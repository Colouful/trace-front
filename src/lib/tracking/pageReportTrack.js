export function initPageRouteTracking() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }
  ("use strict");

  // 1. 单例保护：防止重复初始化
  if (window.__ROUTE_TRACKING_SDK__) return;

  var originalMethods = {
    pushState: history.pushState,
    replaceState: history.replaceState,
  };

  // 2. 内部状态管理
  var state = {
    currentUrl: location.href,
    enterTime: Date.now(),

    // 【核心】ID 接力系统
    // 初始化时生成第一页的 ID
    current_duration_id: generateUUID(),

    lastReportUrl: "",
    lastReportTime: 0,

    // 定时器引用
    debounceTimer: null,
    retryTimer: null,

    // 状态标记
    initRetryCount: 0,
    hasReportedOnce: false,
    isPaused: false,
  };

  var DEBOUNCE_DELAY = 50;
  var DEDUP_INTERVAL = 300;
  var MAX_INIT_RETRIES = 3;

  /** ================== 工具函数 ================== */

  // 生成 UUID (v4 变体)
  function generateUUID() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
      /[xy]/g,
      function (c) {
        var r = (Math.random() * 16) | 0,
          v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      },
    );
  }

  function mergeProps(base, extra) {
    var result = {};
    for (var k in base) {
      if (Object.prototype.hasOwnProperty.call(base, k)) result[k] = base[k];
    }
    for (var j in extra) {
      if (Object.prototype.hasOwnProperty.call(extra, j)) result[j] = extra[j];
    }
    console.log("mergeResult", result);

    return result;
  }

  /** ================== 核心上报逻辑 ================== */

  function reportRoute(from, to, type, snapshotDuration) {
    try {
      if (!window.__ROUTE_TRACKING_SDK__) return;

      var now = Date.now();

      // 去重逻辑：短时间内重复上报同一 URL 视为抖动
      if (
        state.lastReportUrl === to &&
        now - state.lastReportTime < DEDUP_INTERVAL
      ) {
        return;
      }

      // Umami 加载检查与重试机制
      if (!window.umami || typeof window.umami.track !== "function") {
        if (!state.hasReportedOnce && state.initRetryCount < MAX_INIT_RETRIES) {
          state.initRetryCount++;
          state.retryTimer = setTimeout(function () {
            reportRoute(from, to, type, snapshotDuration);
          }, 1000);
        }
        return;
      }

      // A. 准备 ID 接力
      // 旧 ID (pre)：上一页的身份证，也是本次 duration 的归属者
      var pre_duration_id = state.current_duration_id;
      // 新 ID (current)：新页面的身份证
      var next_duration_id = generateUUID();

      // B. 计算时长
      // 使用传入的快照(snapshot)，保证时间计算截止到跳转发生的那一刻
      var duration =
        snapshotDuration !== undefined
          ? snapshotDuration
          : Math.floor((now - state.enterTime) / 1000);

      state.lastReportUrl = to;
      state.lastReportTime = now;
      state.hasReportedOnce = true;

      // C. 发送数据
      window.umami.track(function (props) {
        return mergeProps(props || {}, {
          // 核心字段：告诉后端把 duration 填给 pre_duration_id，并创建 next_duration_id
          pre_duration_id: pre_duration_id,
          current_duration_id: next_duration_id,
          duration: duration,
          // 基础信息
          referrer: from,
          currentUrl: to,
          title: document.tempTitle,
          routeType: type,
        });
      });

      // D. 状态流转
      // 只有在上报成功发起后，才将当前 ID 更新为新 ID
      state.current_duration_id = next_duration_id;
      state.enterTime = Date.now(); // 重置计时器
    } catch (e) {
      // 生产环境静默错误
    }
  }

  /** ================== 防抖调度 ================== */

  function scheduleReport(from, to, type) {
    clearTimeout(state.debounceTimer);

    // 【重要】立即捕获当前状态快照
    // 必须在防抖等待之前锁定时间，防止等待期间的时间被计入上一页
    var snapshotDuration = Math.floor((Date.now() - state.enterTime) / 1000);

    // 立即更新状态，防止 Hash/PopState 竞争导致 from 获取错误
    state.currentUrl = to;
    state.isPaused = false;

    // 注意：state.enterTime 和 state.current_duration_id 在这里先不更新
    // 它们会在 reportRoute 真正执行时更新，或者由 reportRoute 使用 snapshot 计算

    state.debounceTimer = setTimeout(function () {
      var targetUrl = to !== null && to !== undefined ? to : location.href;
      reportRoute(from, targetUrl, type, snapshotDuration);
    }, DEBOUNCE_DELAY);
  }

  /** ================== 事件监听 ================== */

  // 1. 页面可见性处理 (Tab 切换 / 最小化 / 关闭)
  function handleVisibilityChange() {
    if (document.visibilityState === "hidden") {
      // 用户离开（切走或关闭）：只上报时长更新，不生成新 ID
      var duration = Math.floor((Date.now() - state.enterTime) / 1000);

      if (window.umami && typeof window.umami.track === "function") {
        try {
          window.umami.track(function (props) {
            return mergeProps(props || {}, {
              routeType: "page-leave",
              // 告诉后端：更新当前这个 duration_id 的时长
              pre_duration_id: state.current_duration_id,
              duration: duration,
              currentUrl: state.currentUrl,
            });
          });
        } catch (e) {}
      }

      state.isPaused = true;
    } else if (document.visibilityState === "visible") {
      // 用户切回：重置计时起点
      // 避免后台挂机时间被计入
      if (state.isPaused) {
        state.enterTime = Date.now();
        state.isPaused = false;
      }
    }
  }

  // 2. 浏览器关闭/刷新兜底
  function handleBeforeUnload() {
    if (document.visibilityState === "hidden") return;

    var duration = Math.floor((Date.now() - state.enterTime) / 1000);
    if (window.umami && typeof window.umami.track === "function") {
      try {
        window.umami.track(function (props) {
          return mergeProps(props || {}, {
            routeType: "beforeunload",
            pre_duration_id: state.current_duration_id,
            duration: duration,
            currentUrl: state.currentUrl,
          });
        });
      } catch (e) {}
    }
  }

  function handlePopState() {
    var to = location.href;
    var from = state.currentUrl;
    if (from !== to) scheduleReport(from, to, "popstate");
  }

  function handleHashChange(e) {
    scheduleReport(e.oldURL, e.newURL, "hashchange");
  }

  // 3. History 方法安全包装
  function wrapHistoryMethod(methodName) {
    var original = originalMethods[methodName];
    if (history[methodName].__wrapped__) return; // 防止重复包装

    history[methodName] = function () {
      var from = location.href;
      var result = original.apply(this, arguments);
      var to = location.href;
      if (from !== to) scheduleReport(from, to, methodName);
      return result;
    };

    history[methodName].__wrapped__ = true;
  }

  /** ================== 初始化与销毁 ================== */

  function init() {
    window.__ROUTE_TRACKING_SDK__ = true;
    wrapHistoryMethod("pushState");
    wrapHistoryMethod("replaceState");

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handleHashChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    // 首次进入：from 为 document.referrer
    var referrer = document.referrer || "";
    scheduleReport(referrer, state.currentUrl, "init");
  }

  window.__ROUTE_TRACKING_DESTROY__ = function () {
    // 还原 History
    if (originalMethods.pushState)
      history.pushState = originalMethods.pushState;
    if (originalMethods.replaceState)
      history.replaceState = originalMethods.replaceState;

    // 移除监听
    window.removeEventListener("popstate", handlePopState);
    window.removeEventListener("hashchange", handleHashChange);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    window.removeEventListener("beforeunload", handleBeforeUnload);

    // 清理定时器
    clearTimeout(state.debounceTimer);
    clearTimeout(state.retryTimer);

    // 重置状态
    window.__ROUTE_TRACKING_SDK__ = false;
    state.initRetryCount = 0;
    state.hasReportedOnce = false;
    state.isPaused = false;
    state.retryTimer = null;
    state.debounceTimer = null;
  };

  // 启动
  init();
}

export function destroyPageRouteTracking() {
  if (typeof window === "undefined") {
    return;
  }
  if (typeof window.__ROUTE_TRACKING_DESTROY__ === "function") {
    window.__ROUTE_TRACKING_DESTROY__();
  }
}
