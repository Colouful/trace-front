/**
 * 重试队列缓存管理器
 * 实现混合方案优化：关键操作立即写入，普通操作批量写入
 */

import { config } from './config';

// 内存缓存
let retryQueueCache: Array<any> | null = null;

// 定时器
let saveTimer: NodeJS.Timeout | null = null;
let forceSaveTimer: NodeJS.Timeout | null = null;

// 状态标记
let isDirty = false;

/**
 * 获取队列存储 key
 */
function getQueueKey(): string {
  return config.storePrefix + (config.retry?.queueKey || 'inputUploadQueue');
}

/**
 * 从 localStorage 读取重试队列
 */
function loadFromLocalStorage(): Array<any> {
  try {
    const queueKey = getQueueKey();
    const queue = localStorage.getItem(queueKey);
    return queue ? JSON.parse(queue) : [];
  } catch (error) {
    console.error('[重试队列缓存] 读取 localStorage 失败:', error);
    return [];
  }
}

/**
 * 写入 localStorage（立即保存）
 */
function saveToLocalStorage(queue: Array<any>): void {
  try {
    const queueKey = getQueueKey();
    localStorage.setItem(queueKey, JSON.stringify(queue));
    retryQueueCache = queue;
    isDirty = false;

    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
  } catch (error: any) {
    console.error('[重试队列缓存] 保存 localStorage 失败:', error);
    if (error.name === 'QuotaExceededError') {
      try {
        const queueKey = getQueueKey();
        const halfQueue = queue.slice(Math.floor(queue.length / 2));
        localStorage.setItem(queueKey, JSON.stringify(halfQueue));
        retryQueueCache = halfQueue;
        isDirty = false;
      } catch (e) {
        console.error('[重试队列缓存] 清理旧数据失败:', e);
      }
    }
  }
}

/**
 * 防抖保存（延迟保存）
 */
function debouncedSave(): void {
  if (saveTimer) {
    clearTimeout(saveTimer);
  }

  const debounceDelay = config.cache?.debounceDelay || 200;
  saveTimer = setTimeout(() => {
    if (isDirty && retryQueueCache !== null) {
      saveToLocalStorage(retryQueueCache);
    }
  }, debounceDelay);
}

/**
 * 启动强制保存定时器（兜底保障）
 */
function startForceSaveTimer(): void {
  if (forceSaveTimer) {
    return;
  }

  const forceSaveInterval = config.cache?.forceSaveInterval || 500;
  forceSaveTimer = setInterval(() => {
    if (isDirty && retryQueueCache !== null) {
      saveToLocalStorage(retryQueueCache);
    }
  }, forceSaveInterval);
}

/**
 * 停止强制保存定时器
 */
function stopForceSaveTimer(): void {
  if (forceSaveTimer) {
    clearInterval(forceSaveTimer);
    forceSaveTimer = null;
  }
}

/**
 * 获取重试队列（优先从缓存读取）
 */
export function getRetryQueue(): Array<any> {
  if (retryQueueCache === null) {
    retryQueueCache = loadFromLocalStorage();
  }
  return retryQueueCache;
}

/**
 * 保存重试队列（混合方案）
 */
export function saveRetryQueue(queue: Array<any>, immediate = false): void {
  retryQueueCache = queue;

  if (immediate) {
    saveToLocalStorage(queue);
  } else {
    isDirty = true;
    debouncedSave();
  }

  startForceSaveTimer();
}

/**
 * 强制刷新缓存到 localStorage（用于页面卸载前）
 */
export function flushRetryQueueToStorage(): void {
  if (isDirty && retryQueueCache !== null) {
    saveToLocalStorage(retryQueueCache);
  }
}

/**
 * 初始化重试队列缓存管理器（注册页面卸载事件）
 */
export function initRetryQueueCache(): void {
  if (retryQueueCache === null) {
    retryQueueCache = loadFromLocalStorage();
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', () => {
      if (isDirty && retryQueueCache !== null) {
        try {
          const queueKey = getQueueKey();
          localStorage.setItem(queueKey, JSON.stringify(retryQueueCache));
        } catch (e) {
          console.error('[重试队列缓存] beforeunload 保存失败:', e);
        }
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushRetryQueueToStorage();
      }
    });
  }

  startForceSaveTimer();
}

/**
 * 销毁重试队列缓存管理器（清理资源）
 */
export function destroyRetryQueueCache(): void {
  flushRetryQueueToStorage();

  stopForceSaveTimer();
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }

  retryQueueCache = null;
  isDirty = false;
}

