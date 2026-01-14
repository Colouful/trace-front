/**
 * 埋点监控独立脚本入口
 * 用于构建独立的 tracking.js，供其他项目通过 script 标签引入使用
 * 注意：文件名是 tracking.js，避免覆盖项目原有的 script.js
 */

import trackingModule from "./index";

// 从 script 标签读取配置
function getScriptConfig(): {
  websiteId?: string;
  hostUrl?: string;
  reportUrl?: string;
  enabled?: boolean;
} {
  if (typeof document === "undefined") {
    return {};
  }

  const script = document.currentScript as HTMLScriptElement | null;
  if (!script) {
    return {};
  }

  const getAttr = (name: string) => script.getAttribute(`data-${name}`);

  const hostUrl = getAttr("host-url");
  const reportUrl =
    getAttr("report-url") || (hostUrl ? `${hostUrl}/api/tracking` : undefined);

  return {
    websiteId: getAttr("website-id") || undefined,
    hostUrl: hostUrl || undefined,
    reportUrl: reportUrl || undefined,
    enabled: getAttr("enabled") !== "false",
  };
}

// 自动初始化（如果 script 标签有配置）
function autoInit(): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const scriptConfig = getScriptConfig();

  // 如果没有配置，不自动初始化
  if (!scriptConfig.websiteId && !scriptConfig.reportUrl) {
    return;
  }

  // 等待 DOM 加载完成
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initFromScriptTag(scriptConfig);
    });
  } else {
    initFromScriptTag(scriptConfig);
  }
}

// 从 script 标签配置初始化
function initFromScriptTag(
  scriptConfig: ReturnType<typeof getScriptConfig>
): void {
  if (!scriptConfig.enabled) {
    console.log("[埋点监控] 已禁用，跳过初始化");
    return;
  }

  const reportUrl = scriptConfig.reportUrl;
  if (!reportUrl) {
    console.warn("[埋点监控] 未配置上报URL，跳过初始化");
    return;
  }

  // 设置模块配置
  trackingModule.setConfig({
    reportUrl: reportUrl,
    enabled: scriptConfig.enabled ?? true,
  });

  // 初始化追踪
  trackingModule.init({
    appid: scriptConfig.websiteId || "default-app",
    pageId: window.location.pathname,
    path: window.location.pathname,
    url: reportUrl,
  });

  console.log("[埋点监控] 已自动初始化", {
    websiteId: scriptConfig.websiteId,
    reportUrl: reportUrl,
  });
}

// 声明全局类型
declare global {
  interface Window {
    umamiTrace: typeof trackingModule;
  }
}

// 导出到 window.umamiTrace（避免与 window.umami 冲突）
if (typeof window !== "undefined") {
  (window as any).umamiTrace = trackingModule;
}

// 自动初始化（在挂载到 window 之后）
autoInit();

export default trackingModule;
