/**
 * 缓存管理器
 * 实现 Cookie 批量写入优化，减少频繁的 Cookie 操作
 */

import { config } from './config';
import { setCookie, getCookie, delCookie } from './utils';

// 内存缓存
let inputDataCache: Record<string, any> | null = null;
let clickDataCache: Array<any> | null = null;

// 定时器
let inputSaveTimer: NodeJS.Timeout | null = null;
let clickSaveTimer: NodeJS.Timeout | null = null;
let forceSaveTimer: NodeJS.Timeout | null = null;

/**
 * 初始化缓存（从 Cookie 读取）
 */
function initCache(type: 'input' | 'click'): void {
  if (type === 'input') {
    if (inputDataCache === null) {
      const cookieData = getCookie(config.inputStoreKey);
      if (cookieData) {
        try {
          inputDataCache = JSON.parse(cookieData);
        } catch (e) {
          inputDataCache = {};
        }
      } else {
        inputDataCache = {};
      }
    }
  } else if (type === 'click') {
    if (clickDataCache === null) {
      const cookieData = getCookie(config.buttonStoreKey);
      if (cookieData) {
        try {
          clickDataCache = JSON.parse(cookieData);
        } catch (e) {
          clickDataCache = [];
        }
      } else {
        clickDataCache = [];
      }
    }
  }
}

/**
 * 刷新输入框数据到 Cookie（立即保存）
 */
function flushInputDataToCookie(): void {
  if (inputDataCache !== null) {
    try {
      setCookie(config.inputStoreKey, JSON.stringify(inputDataCache));
      if (inputSaveTimer) {
        clearTimeout(inputSaveTimer);
        inputSaveTimer = null;
      }
    } catch (e) {
      console.error('[缓存管理器] 保存输入框数据到 Cookie 失败:', e);
    }
  }
}

/**
 * 刷新按钮点击数据到 Cookie（立即保存）
 */
function flushClickDataToCookie(): void {
  if (clickDataCache !== null) {
    try {
      setCookie(config.buttonStoreKey, JSON.stringify(clickDataCache));
      if (clickSaveTimer) {
        clearTimeout(clickSaveTimer);
        clickSaveTimer = null;
      }
    } catch (e) {
      console.error('[缓存管理器] 保存按钮点击数据到 Cookie 失败:', e);
    }
  }
}

/**
 * 防抖保存输入框数据（延迟保存）
 */
function debouncedSaveInputData(): void {
  if (inputSaveTimer) {
    clearTimeout(inputSaveTimer);
  }
  const debounceDelay = config.cache?.debounceDelay || 200;
  inputSaveTimer = setTimeout(() => {
    flushInputDataToCookie();
  }, debounceDelay);
}

/**
 * 防抖保存按钮点击数据（延迟保存）
 */
function debouncedSaveClickData(): void {
  if (clickSaveTimer) {
    clearTimeout(clickSaveTimer);
  }
  const debounceDelay = config.cache?.debounceDelay || 200;
  clickSaveTimer = setTimeout(() => {
    flushClickDataToCookie();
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
    if (inputDataCache !== null) {
      flushInputDataToCookie();
    }
    if (clickDataCache !== null) {
      flushClickDataToCookie();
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
 * 获取输入框数据（从缓存或 Cookie）
 */
export function getInputDataCache(): Record<string, any> {
  initCache('input');
  return inputDataCache || {};
}

/**
 * 更新输入框数据缓存
 */
export function updateInputDataCache(data: Record<string, any>, immediate = false): void {
  initCache('input');
  inputDataCache = data;

  if (immediate) {
    flushInputDataToCookie();
  } else {
    debouncedSaveInputData();
  }

  startForceSaveTimer();
}

/**
 * 获取按钮点击数据缓存（从缓存或 Cookie）
 */
export function getClickDataCache(): Array<any> {
  initCache('click');
  return clickDataCache || [];
}

/**
 * 更新按钮点击数据缓存
 */
export function updateClickDataCache(data: Array<any>, immediate = true): void {
  initCache('click');
  clickDataCache = data;

  if (immediate) {
    flushClickDataToCookie();
  } else {
    debouncedSaveClickData();
  }

  startForceSaveTimer();
}

/**
 * 清除输入框数据缓存
 */
export function clearInputDataCache(): void {
  inputDataCache = null;
  if (inputSaveTimer) {
    clearTimeout(inputSaveTimer);
    inputSaveTimer = null;
  }
  try {
    delCookie(config.inputStoreKey);
  } catch (e) {
    console.error('[缓存管理器] 清除输入框数据失败:', e);
  }
}

/**
 * 清除按钮点击数据缓存
 */
export function clearClickDataCache(): void {
  clickDataCache = null;
  if (clickSaveTimer) {
    clearTimeout(clickSaveTimer);
    clickSaveTimer = null;
  }
  try {
    delCookie(config.buttonStoreKey);
  } catch (e) {
    console.error('[缓存管理器] 清除按钮点击数据失败:', e);
  }
}

/**
 * 强制刷新所有缓存到 Cookie（用于页面卸载前）
 */
export function flushAllCacheToCookie(): void {
  flushInputDataToCookie();
  flushClickDataToCookie();
}

/**
 * 初始化缓存管理器（注册页面卸载事件）
 */
export function initCacheManager(): void {
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', () => {
      flushAllCacheToCookie();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushAllCacheToCookie();
      }
    });
  }

  startForceSaveTimer();
}

/**
 * 销毁缓存管理器（清理资源）
 */
export function destroyCacheManager(): void {
  flushAllCacheToCookie();

  stopForceSaveTimer();
  if (inputSaveTimer) {
    clearTimeout(inputSaveTimer);
    inputSaveTimer = null;
  }
  if (clickSaveTimer) {
    clearTimeout(clickSaveTimer);
    clickSaveTimer = null;
  }

  inputDataCache = null;
  clickDataCache = null;
}

