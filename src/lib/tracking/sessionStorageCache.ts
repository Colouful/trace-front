/**
 * SessionStorage 缓存管理器
 * 优化：只在值变化时写入，减少不必要的 sessionStorage 写入操作
 */

import { config } from './config';
import { getSessionStorage, setSessionStorage } from './utils';

// 内存缓存：记录已写入的值（用于比较，避免重复写入）
const sessionStorageCache = new Map<string, string>();

/**
 * 设置 SessionStorage（只在值变化时写入）
 */
export function setSessionStorageOptimized(key: string, value: string): void {
  const fullKey = config.storePrefix + key;
  const cachedValue = sessionStorageCache.get(fullKey);

  if (cachedValue === value) {
    return;
  }

  setSessionStorage(key, value);
  sessionStorageCache.set(fullKey, value);
}

/**
 * 初始化 SessionStorage 缓存（从 sessionStorage 读取当前值）
 */
export function initSessionStorageCache(): void {
  sessionStorageCache.clear();
}

/**
 * 批量设置 SessionStorage（只在值变化时写入）
 */
export function setSessionStorageBatch(data: Record<string, any>): void {
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      setSessionStorageOptimized(key, String(data[key]));
    }
  }
}

/**
 * 清除 SessionStorage 缓存
 */
export function clearSessionStorageCache(): void {
  sessionStorageCache.clear();
}

// 导出 getSessionStorage 和 setSessionStorage 的辅助函数
export function getSessionStorageValue(key: string): string | null {
  return getSessionStorage(key);
}

export function setSessionStorageValue(key: string, value: string): void {
  setSessionStorage(key, value);
}

