/**
 * 重试队列模块
 */

import { config } from './config';
import { scheduleIdle, postJson } from './transport';
import {
  getRetryQueue as getRetryQueueFromCache,
  saveRetryQueue as saveRetryQueueToCache,
  initRetryQueueCache,
  destroyRetryQueueCache,
  flushRetryQueueToStorage,
} from './retryQueueCache';

let processTimer: NodeJS.Timeout | null = null;
let isProcessing = false;
let customReportFunction: ((url: string, data: any[], config: any) => Promise<any>) | null = null;

// 去重逻辑优化：缓存已计算的 key
const itemKeyCache = new Map<string, string>();
const queueUniqueIdIndex = new Map<string, number>();

/**
 * 设置自定义上报方法
 */
export function setReportFunction(
  reportFunction: (url: string, data: any[], config: any) => Promise<any>
): void {
  customReportFunction = reportFunction;
}

/**
 * 获取重试队列（使用缓存管理器）
 */
export function getRetryQueue(): Array<any> {
  return getRetryQueueFromCache();
}

/**
 * 保存重试队列（使用缓存管理器）
 */
export function saveRetryQueue(queue: Array<any>, immediate = false): void {
  saveRetryQueueToCache(queue, immediate);
}

/**
 * 生成数据项的唯一标识（用于去重）
 */
function generateItemKey(uploadParams: any): string {
  try {
    const data = uploadParams.data || [];

    if (data.length === 0) {
      return 'empty';
    }

    const uniqueIds = data.map((item: any) => item.uniqueId).filter((id: any) => id);

    if (uniqueIds.length === data.length) {
      uniqueIds.sort();
      const key = uniqueIds.join('|');
      if (uniqueIds.length > 0 && !itemKeyCache.has(uniqueIds[0])) {
        itemKeyCache.set(uniqueIds[0], key);
      }
      return key;
    }

    const dataStr = JSON.stringify(data);
    if (itemKeyCache.has(dataStr)) {
      return itemKeyCache.get(dataStr)!;
    }

    const coreFields = data.map((item: any) => {
      const core: any = {};
      if (item.appid !== undefined) core.appid = item.appid;
      if (item.eleId !== undefined) core.eleId = item.eleId;
      if (item.event !== undefined) core.event = item.event;
      if (item.val !== undefined) core.val = item.val;
      return core;
    });

    coreFields.sort((a: any, b: any) => {
      if (a.appid !== b.appid) {
        return (a.appid || '').localeCompare(b.appid || '');
      }
      if (a.eleId !== b.eleId) {
        return (a.eleId || '').localeCompare(b.eleId || '');
      }
      if (a.event !== b.event) {
        return (a.event || '').localeCompare(b.event || '');
      }
      if (a.val !== b.val) {
        return (a.val || '').localeCompare(b.val || '');
      }
      return 0;
    });

    const coreStr = JSON.stringify(coreFields);
    itemKeyCache.set(dataStr, coreStr);
    return coreStr;
  } catch (e) {
    return `error_${Date.now()}`;
  }
}

/**
 * 检查数据中是否有 uniqueId 已存在于队列中
 */
function findDuplicateByUniqueId(newData: Array<any>, queue: Array<any>): number {
  if (!newData || newData.length === 0) {
    return -1;
  }

  const newUniqueIds = new Set(newData.map((item: any) => item.uniqueId).filter((id: any) => id));

  if (newUniqueIds.size === 0) {
    return -1;
  }

  for (const uniqueId of newUniqueIds) {
    if (queueUniqueIdIndex.has(uniqueId)) {
      const queueIndex = queueUniqueIdIndex.get(uniqueId)!;
      if (queueIndex >= 0 && queueIndex < queue.length) {
        return queueIndex;
      }
    }
  }

  for (let i = 0; i < queue.length; i++) {
    const queueItem = queue[i];
    const queueData = queueItem.params?.data || [];

    for (const queueDataItem of queueData) {
      if (queueDataItem.uniqueId && newUniqueIds.has(queueDataItem.uniqueId)) {
        queueUniqueIdIndex.set(queueDataItem.uniqueId, i);
        return i;
      }
    }
  }

  return -1;
}

/**
 * 更新队列 uniqueId 索引
 */
function updateQueueUniqueIdIndex(queue: Array<any>): void {
  queueUniqueIdIndex.clear();
  for (let i = 0; i < queue.length; i++) {
    const queueItem = queue[i];
    const queueData = queueItem.params?.data || [];
    for (const queueDataItem of queueData) {
      if (queueDataItem.uniqueId) {
        queueUniqueIdIndex.set(queueDataItem.uniqueId, i);
      }
    }
  }
}

/**
 * 添加到重试队列
 */
export function addToRetryQueue(uploadParams: any): void {
  if (!config.retry?.enabled) {
    return;
  }

  const queue = getRetryQueue();
  const newData = uploadParams.data || [];

  updateQueueUniqueIdIndex(queue);

  const duplicateIndex = findDuplicateByUniqueId(newData, queue);

  if (duplicateIndex !== -1) {
    return;
  }

  const newItemKey = generateItemKey(uploadParams);
  const existingIndex = queue.findIndex((item: any) => {
    const itemKey = generateItemKey(item.params);
    return itemKey === newItemKey && itemKey !== 'empty';
  });

  if (existingIndex !== -1) {
    return;
  }

  if (queue.length >= (config.retry?.maxQueueLength || 100)) {
    queue.shift();
  }

  const queueItem = {
    params: uploadParams,
    retryCount: 0,
    actionTime: Date.now(),
    lastRetryTime: null as number | null,
    suspendUntil: null as number | null,
  };

  queue.push(queueItem);
  saveRetryQueue(queue, true);

  updateQueueUniqueIdIndex(queue);

  processRetryQueue();
}

/**
 * 处理重试队列
 */
export function processRetryQueue(): void {
  if (!config.retry?.enabled) {
    return;
  }

  if (isProcessing) {
    return;
  }

  const queue = getRetryQueue();

  updateQueueUniqueIdIndex(queue);

  if (queue.length === 0) {
    return;
  }

  const now = Date.now();
  const maxRetryCount = config.retry?.maxRetries || 5;

  for (let i = 0; i < queue.length; i++) {
    const item = queue[i];
    const currentRetryCount = typeof item.retryCount === 'number' ? item.retryCount : 0;

    if (currentRetryCount >= maxRetryCount) {
      if (!item.suspendUntil) {
        const suspendUntil = now + (config.retry?.suspendRetryAfterMax || 3600000);
        item.suspendUntil = suspendUntil;
        queue[i] = item;
        saveRetryQueue(queue, false);
        updateQueueUniqueIdIndex(queue);
        continue;
      }

      if (item.suspendUntil && now < item.suspendUntil) {
        const remainingTime = Math.ceil((item.suspendUntil - now) / 1000 / 60);
        const lastCheck = item.lastSuspendCheck || 0;
        if (now - lastCheck > 60000) {
          item.lastSuspendCheck = now;
          queue[i] = item;
          saveRetryQueue(queue, false);
          updateQueueUniqueIdIndex(queue);
        }
        continue;
      }

      if (item.suspendUntil && now >= item.suspendUntil) {
        item.retryCount = 0;
        item.suspendUntil = null;
        item.lastRetryTime = null;
        item.lastSuspendCheck = null;
        queue[i] = item;
        saveRetryQueue(queue, false);
        updateQueueUniqueIdIndex(queue);
        continue;
      }
    }

    if (currentRetryCount < maxRetryCount) {
      if (
        item.lastRetryTime &&
        now - item.lastRetryTime < (config.retry?.retryDelay || 1000)
      ) {
        continue;
      }

      isProcessing = true;
      item.lastRetryTime = now;
      item.retryCount = currentRetryCount + 1;

      queue[i] = item;
      saveRetryQueue(queue, false);

      const currentRetryCountForLog = item.retryCount;
      const itemIndex = i;
      const maxRetryCountForClosure = maxRetryCount;

      const executeRetry = () => {
        const latestQueue = getRetryQueue();
        if (latestQueue.length === 0 || latestQueue.length <= itemIndex) {
          isProcessing = false;
          return;
        }
        const latestItem = latestQueue[itemIndex];
        const { url, data, ...otherParams } = latestItem.params;
        const retryTime = Date.now();

        const actualRetryCount = latestItem.retryCount || currentRetryCountForLog;

        if (customReportFunction && typeof customReportFunction === 'function') {
          try {
            customReportFunction(url, data, otherParams);

            latestQueue.splice(itemIndex, 1);
            saveRetryQueue(latestQueue, true);
            updateQueueUniqueIdIndex(latestQueue);
            isProcessing = false;

            setTimeout(() => {
              processRetryQueue();
            }, 100);
          } catch (error) {
            isProcessing = false;

            const updatedQueue = getRetryQueue();
            if (updatedQueue.length === 0 || updatedQueue.length <= itemIndex) {
              isProcessing = false;
              return;
            }
            const updatedItem = updatedQueue[itemIndex];
            const failureTime = Date.now();

            if (updatedItem.retryCount >= maxRetryCountForClosure) {
              if (!updatedItem.suspendUntil) {
                const suspendUntil = failureTime + (config.retry?.suspendRetryAfterMax || 3600000);
                updatedItem.suspendUntil = suspendUntil;
              }
              updatedQueue[itemIndex] = updatedItem;
              saveRetryQueue(updatedQueue, false);
              updateQueueUniqueIdIndex(updatedQueue);
            } else {
              updatedQueue[itemIndex] = updatedItem;
              saveRetryQueue(updatedQueue, false);
              updateQueueUniqueIdIndex(updatedQueue);
            }

            setTimeout(() => {
              processRetryQueue();
            }, config.retry?.retryDelay || 1000);
          }
          return;
        }

        postJson(url, data)
          .then(() => {
            latestQueue.splice(itemIndex, 1);
            saveRetryQueue(latestQueue, true);
            updateQueueUniqueIdIndex(latestQueue);
            isProcessing = false;

            setTimeout(() => {
              processRetryQueue();
            }, 100);
          })
          .catch(() => {
            isProcessing = false;

            const updatedQueue = getRetryQueue();
            if (updatedQueue.length === 0 || updatedQueue.length <= itemIndex) {
              isProcessing = false;
              return;
            }
            const updatedItem = updatedQueue[itemIndex];
            const failureTime = Date.now();

            if (updatedItem.retryCount >= maxRetryCountForClosure) {
              if (!updatedItem.suspendUntil) {
                const suspendUntil = failureTime + (config.retry?.suspendRetryAfterMax || 3600000);
                updatedItem.suspendUntil = suspendUntil;
              }
              updatedQueue[itemIndex] = updatedItem;
              saveRetryQueue(updatedQueue, false);
              updateQueueUniqueIdIndex(updatedQueue);
            } else {
              updatedQueue[itemIndex] = updatedItem;
              saveRetryQueue(updatedQueue, false);
              updateQueueUniqueIdIndex(updatedQueue);
            }

            setTimeout(() => {
              processRetryQueue();
            }, config.retry?.retryDelay || 1000);
          });
      };

      scheduleIdle(executeRetry, 2000, true);

      return;
    }
  }
}

/**
 * 启动重试队列处理
 */
export function startRetryQueue(): void {
  if (!config.retry?.enabled) {
    return;
  }

  if (processTimer) {
    return;
  }

  initRetryQueueCache();

  const pollInterval = config.retry?.pollInterval || 5000;

  processTimer = setInterval(() => {
    processRetryQueue();
  }, pollInterval);

  processRetryQueue();
}

/**
 * 停止重试队列处理
 */
export function stopRetryQueue(): void {
  flushRetryQueueToStorage();

  destroyRetryQueueCache();

  if (processTimer) {
    clearInterval(processTimer);
    processTimer = null;
  }
}

/**
 * 清空重试队列
 */
export function clearRetryQueue(): void {
  saveRetryQueue([], true);
}

