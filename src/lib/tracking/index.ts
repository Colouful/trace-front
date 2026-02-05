/**
 * 埋点监控模块主入口
 */

import { setConfig, getConfig, resetConfig } from "./config";
import { initTracker, clearBoundElements, removeTracker } from "./tracker";
import {
  initPageRouteTracking,
  destroyPageRouteTracking,
} from "./pageReportTrack";
import {
  uploadInputData,
  uploadClickData,
  uploadDataWithBeacon,
  setDebugCallback,
} from "./upload";
import {
  getRetryQueue,
  startRetryQueue,
  stopRetryQueue,
  clearRetryQueue,
  setReportFunction,
} from "./retryQueue";
import {
  initCacheManager,
  destroyCacheManager,
  flushAllCacheToCookie,
} from "./cacheManager";
import {
  initSessionStorageCache,
  clearSessionStorageCache,
} from "./sessionStorageCache";
import { initBatchReportManager } from "./batchReportManager";
import type { TrackingConfig, ModuleConfig, TrackingData } from "./types";

// 当前上报配置
let currentPostConfig: TrackingConfig | null = null;
const TRACKING_KEYS_PREFIX = "TRACKING_KEYS_";

async function defaultReportFunction(
  url: string,
  data: TrackingData[],
  config: TrackingConfig,
): Promise<any> {
  const reportData = data?.[0];
  if (!reportData) {
    console.warn("reportFunc: 没有数据需要上报");
    return;
  }
  try {
    const umami = typeof window === "undefined" ? null : (window as any).umami;
    if (!umami || typeof umami.track !== "function") {
      throw new Error("window.umami.track 不存在或不是函数");
    }
    const result = umami.track(reportData.eleId, reportData);
    if (result && typeof (result as Promise<unknown>).then === "function") {
      await result;
    }
    return result;
  } catch (error) {
    console.error("reportFunc 上报失败:", error);
    throw error;
  }
}

async function fetchEventDictKeys(postConfig: TrackingConfig): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }

  const { getKeysApi, websiteId } = postConfig;
  if (!getKeysApi || !websiteId) {
    return;
  }

  try {
    const response = await fetch(getKeysApi, { method: "GET" });
    if (!response.ok) {
      throw new Error(`getKeysApi 请求失败: ${response.status}`);
    }
    const payload = await response.json();
    const data = payload?.data;
    const keys = {
      activeKeys: Array.isArray(data?.activeKeys) ? data.activeKeys : [],
      deprecateKeys: Array.isArray(data?.deprecateKeys)
        ? data.deprecateKeys
        : [],
      archivedKeys: Array.isArray(data?.archivedKeys) ? data.archivedKeys : [],
      draftKeys: Array.isArray(data?.draftKeys) ? data.draftKeys : [],
    };
    localStorage.setItem(`${TRACKING_KEYS_PREFIX}${websiteId}`, JSON.stringify(keys));
  } catch (error) {
    console.error("getKeysApi 请求异常:", error);
  }
}

/**
 * 初始化埋点监控
 */
export function init(postConfig: TrackingConfig): void {
  if (!postConfig) {
    return;
  }

  //调用接口，根据website_id获取当前项目的事件字典
  //存储在localstorage中
  //存储key为website_id的key值
  void fetchEventDictKeys(postConfig);

  const hasReportUrl = !!(postConfig.url || config.reportUrl);
  if (!hasReportUrl && !postConfig.reportFunction) {
    postConfig.reportFunction = defaultReportFunction;
  }

  // 保存配置
  currentPostConfig = postConfig;

  // 如果提供了自定义上报方法，设置到重试队列
  if (
    postConfig.reportFunction &&
    typeof postConfig.reportFunction === "function"
  ) {
    setReportFunction(postConfig.reportFunction);
  }

  // 初始化缓存管理器（注册页面卸载事件）
  initCacheManager();

  // 初始化 SessionStorage 缓存管理器
  initSessionStorageCache();

  // 初始化批量上报管理器
  initBatchReportManager();

  // 如果重试机制已开启，启动重试队列处理
  if (config.retry?.enabled) {
    startRetryQueue();
  }

  // 初始化追踪
  initTracker(postConfig);
  if (config.tracking?.enabledRoute) {
    initPageRouteTracking();
  } else {
    destroyPageRouteTracking();
  }

  // 注册页面卸载事件，使用 sendBeacon 作为兜底
  if (typeof window !== "undefined") {
    window.addEventListener("beforeunload", () => {
      flush(currentPostConfig, true);
    });

    // 标签页切换时也使用 sendBeacon（移动端更可靠）
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        flush(currentPostConfig, true);
      }
    });
  }
}

/**
 * 手动触发上报
 */
export function flush(
  postConfig?: TrackingConfig | null,
  useBeacon = false,
): void {
  // 先强制保存所有缓存到 Cookie（确保数据不丢失）
  flushAllCacheToCookie();

  const config = postConfig || currentPostConfig;
  if (!config) {
    return;
  }

  if (useBeacon) {
    // 页面卸载时使用 sendBeacon 作为兜底
    uploadDataWithBeacon(config, "input");
    uploadDataWithBeacon(config, "click");
  } else {
    // 正常情况使用 XHR
    uploadInputData(config);
    uploadClickData(config);
  }
}

/**
 * 销毁模块（清理资源）
 */
export function destroy(): void {
  // 保存所有缓存到 Cookie
  flushAllCacheToCookie();

  // 销毁缓存管理器
  destroyCacheManager();

  // 清除 SessionStorage 缓存
  clearSessionStorageCache();

  // 停止重试队列
  stopRetryQueue();

  // 清除已绑定元素
  clearBoundElements();

  // 移除事件监听器
  removeTracker();
  destroyPageRouteTracking();

  // 清空配置
  currentPostConfig = null;
}

// 导出所有API
const trackingModule = {
  /**
   * 初始化埋点监控
   */
  init,

  /**
   * 手动触发上报
   */
  flush,

  /**
   * 设置模块配置
   */
  setConfig,

  /**
   * 获取模块配置
   */
  getConfig,

  /**
   * 重置配置
   */
  resetConfig,

  /**
   * 设置调试回调
   */
  setDebug: setDebugCallback,

  /**
   * 清除已绑定元素记录
   */
  clearBoundElements,

  /**
   * 获取重试队列（用于调试）
   */
  getRetryQueue,

  /**
   * 清空重试队列
   */
  clearRetryQueue,

  /**
   * 销毁模块
   */
  destroy,
};

// 挂载到 window.umamiTrace（避免与 window.umami 冲突）
if (typeof window !== "undefined") {
  (window as any).umamiTrace = trackingModule;
}

export default trackingModule;

// 导出类型
export type { TrackingConfig, ModuleConfig };

// 导出 config 供其他模块使用
import { config } from "./config";
export { config };
