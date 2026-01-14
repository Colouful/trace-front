/**
 * 批量上报管理器
 * 实现批量上报功能：收集多条数据后统一上报，减少网络请求次数
 */

import { config } from './config';
import { getLocalStorage, setLocalStorage } from './utils';
import { getInputReportData, getButtonReportData } from './storage';

// 当前数据条数（从本地存储读取，避免每次读取所有数据）
let currentInputCount = 0;
let currentClickCount = 0;

/**
 * 获取数据条数存储 key
 */
function getCountKey(type: 'input' | 'click'): string {
  return `${config.storePrefix}batch_${type}_count`;
}

/**
 * 从本地存储读取数据条数
 */
function getDataCount(type: 'input' | 'click'): number {
  const key = getCountKey(type);
  const count = getLocalStorage(key);
  return count ? parseInt(count, 10) : 0;
}

/**
 * 更新数据条数到本地存储
 */
function setDataCount(type: 'input' | 'click', count: number): void {
  const key = getCountKey(type);
  setLocalStorage(key, count.toString());
  if (type === 'input') {
    currentInputCount = count;
  } else {
    currentClickCount = count;
  }
}

/**
 * 初始化批量上报管理器（从本地存储读取数据条数）
 */
export function initBatchReportManager(): void {
  currentInputCount = getDataCount('input');
  currentClickCount = getDataCount('click');
  console.log('[批量上报] 初始化批量上报管理器', {
    currentInputCount,
    currentClickCount,
    maxCount: config.batchReport?.maxCount || 10,
  });
}

/**
 * 添加输入框数据到批量队列
 */
export function addInputToBatch(dataCount: number): boolean {
  if (!config.batchReport?.enabled) {
    return false;
  }

  if (dataCount <= 0) {
    return false;
  }

  const newCount = currentInputCount + dataCount;
  setDataCount('input', newCount);

  console.log('[批量上报] 输入框数据加入批量队列', {
    currentCount: newCount,
    maxCount: config.batchReport.maxCount,
    dataCount: dataCount,
  });

  return newCount >= config.batchReport.maxCount;
}

/**
 * 添加按钮点击数据到批量队列
 */
export function addClickToBatch(dataCount: number): boolean {
  if (!config.batchReport?.enabled) {
    return false;
  }

  if (dataCount <= 0) {
    return false;
  }

  const newCount = currentClickCount + dataCount;
  setDataCount('click', newCount);

  console.log('[批量上报] 按钮点击数据加入批量队列', {
    currentCount: newCount,
    maxCount: config.batchReport.maxCount,
    dataCount: dataCount,
  });

  return newCount >= config.batchReport.maxCount;
}

/**
 * 重置输入框批量计数（上报后调用）
 */
export function resetInputBatchCount(): void {
  if (!config.batchReport?.enabled) {
    return;
  }
  setDataCount('input', 0);
  console.log('[批量上报] 输入框批量计数已重置');
}

/**
 * 重置按钮点击批量计数（上报后调用）
 */
export function resetClickBatchCount(): void {
  if (!config.batchReport?.enabled) {
    return;
  }
  setDataCount('click', 0);
  console.log('[批量上报] 按钮点击批量计数已重置');
}

/**
 * 重置所有批量计数（用于测试或重置）
 */
export function resetAllBatchCount(): void {
  resetInputBatchCount();
  resetClickBatchCount();
}

/**
 * 获取当前批量数据条数（用于调试）
 */
export function getBatchCount(): { input: number; click: number; maxCount: number } {
  return {
    input: currentInputCount,
    click: currentClickCount,
    maxCount: config.batchReport?.maxCount || 10,
  };
}

