/**
 * 埋点监控上报模块
 */

import { config } from './config';
import {
  formatDateTime,
  getPlatform,
  getStoreUuid,
  createMd5,
  createTokenId,
  createUniqueId,
  getSessionStorage,
  getLocalStorage,
} from './utils';
import {
  getInputReportData,
  clearAcquisitionData,
  getButtonReportData,
  clearAcquisitionClickData,
} from './storage';
import { addToRetryQueue } from './retryQueue';
import { scheduleIdle, sendBeaconJson, postJson } from './transport';
import {
  setSessionStorageOptimized,
  setSessionStorageBatch,
  initSessionStorageCache,
} from './sessionStorageCache';
import {
  addInputToBatch,
  addClickToBatch,
  resetInputBatchCount,
  resetClickBatchCount,
  initBatchReportManager,
} from './batchReportManager';
import type { TrackingConfig, TrackingData } from './types';

// 调试回调
let debugCallback: ((data: TrackingData[]) => void) | null = null;

/**
 * 设置调试回调
 */
export function setDebugCallback(callback: (data: TrackingData[]) => void): void {
  debugCallback = callback;
}

/**
 * 获取会话信息
 */
function getSessionInfo(): Record<string, any> {
  // 这里可以扩展会话信息
  return {};
}

/**
 * 构建上报数据
 */
function buildUploadData(
  data: Array<any>,
  postConfig: TrackingConfig,
  eventType: 'input_status' | 'icon_click'
): TrackingData[] {
  const ctime = formatDateTime(Date.now());
  let zuid = postConfig.zuid;
  zuid = getStoreUuid(zuid);
  const ua = navigator.userAgent.toLowerCase();
  const sessInfo = getSessionInfo();

  // 缓存上报项到 sessionStorage（只在值变化时写入，性能优化）
  const sessionData: Record<string, any> = {};
  for (const key in postConfig) {
    if (
      key !== 'zuid' &&
      key !== 'url' &&
      key !== 'success' &&
      key !== 'error' &&
      key !== 'otherUpload' &&
      key !== 'reportFunction'
    ) {
      sessionData[key] = (postConfig as any)[key];
    }
  }
  setSessionStorageBatch(sessionData);

  // 生成或获取 sessionId（只在不存在时写入）
  if (!getSessionStorage('sessionId')) {
    setSessionStorageOptimized('sessionId', createMd5());
  }

  // 在循环外预先读取所有需要的 sessionStorage 值（性能优化）
  const cachedAppid = getSessionStorage('appid') || postConfig.appid || '';
  const cachedUgid =
    getSessionStorage(config.ugidName) ||
    getLocalStorage(config.ugidName) ||
    postConfig.userGid ||
    '';
  const cachedDistrict = getSessionStorage('district') || postConfig.district || '';
  const cachedAppver = getSessionStorage('appver') || postConfig.appver || config.h5appver;
  const cachedCh = getSessionStorage('ch') || postConfig.ch || getPlatform();
  const cachedTokenId =
    getSessionStorage(config.tokenIdName) ||
    getLocalStorage(config.tokenIdName) ||
    createTokenId();
  const cachedSessionId = getSessionStorage('sessionId') || '';

  // 构建上传数据
  const uploadData = data.map((item) => {
    // 获取核心字段用于生成唯一ID
    const appid = cachedAppid;
    const eleId = item.eleId || '';
    const event = eventType;
    const val = item.val || '';
    const clickTime = item.clickTime || '';

    return {
      ...item,
      appid: appid,
      ctime: ctime,
      zuid: zuid,
      ua: ua,
      pageId: postConfig.pageId || (sessInfo && (sessInfo as any).pageIdCurrent) || '',
      event: event,
      path: postConfig.path || window.location.pathname,
      ugid: cachedUgid,
      district: cachedDistrict,
      version: config.h5appver,
      appver: cachedAppver,
      ch: cachedCh,
      tokenId: cachedTokenId,
      sessionId: cachedSessionId,
      uniqueId: createUniqueId(appid, eleId, event, val, clickTime),
      ...postConfig,
    };
  });

  return uploadData;
}

/**
 * 构建按钮点击上报数据
 */
function buildClickUploadData(
  data: Array<any>,
  postConfig: TrackingConfig
): TrackingData[] {
  const ctime = formatDateTime(Date.now());
  let zuid = postConfig.zuid;
  zuid = getStoreUuid(zuid);
  const ua = navigator.userAgent.toLowerCase();
  const sessInfo = getSessionInfo();

  // 缓存上报项到 sessionStorage
  const sessionData: Record<string, any> = {};
  for (const key in postConfig) {
    if (
      key !== 'zuid' &&
      key !== 'url' &&
      key !== 'success' &&
      key !== 'error' &&
      key !== 'otherUpload' &&
      key !== 'reportFunction'
    ) {
      sessionData[key] = (postConfig as any)[key];
    }
  }
  setSessionStorageBatch(sessionData);

  // 生成或获取 sessionId
  if (!getSessionStorage('sessionId')) {
    setSessionStorageOptimized('sessionId', createMd5());
  }

  // 在循环外预先读取所有需要的 sessionStorage 值
  const cachedAppid = getSessionStorage('appid') || postConfig.appid || '';
  const cachedUgid =
    getSessionStorage(config.ugidName) ||
    getLocalStorage(config.ugidName) ||
    postConfig.userGid ||
    '';
  const cachedDistrict = getSessionStorage('district') || postConfig.district || '';
  const cachedAppver = getSessionStorage('appver') || postConfig.appver || config.h5appver;
  const cachedCh = getSessionStorage('ch') || postConfig.ch || getPlatform();
  const cachedTokenId =
    getSessionStorage(config.tokenIdName) ||
    getLocalStorage(config.tokenIdName) ||
    createTokenId();
  const cachedSessionId = getSessionStorage('sessionId') || '';

  // 构建上传数据
  const uploadData = data.map((item) => {
    const appid = cachedAppid;
    const eleId = item.eleId || '';
    const event = 'icon_click';
    const val = '';
    const clickTime = item.clickTime || '';

    return {
      ...item,
      appid: appid,
      ctime: ctime,
      zuid: zuid,
      ua: ua,
      pageId: postConfig.pageId || (sessInfo && (sessInfo as any).pageIdCurrent) || '',
      event: event,
      path: postConfig.path || window.location.pathname,
      ugid: cachedUgid,
      district: cachedDistrict,
      version: config.h5appver,
      appver: cachedAppver,
      ch: cachedCh,
      tokenId: cachedTokenId,
      sessionId: cachedSessionId,
      uniqueId: createUniqueId(appid, eleId, event, val, clickTime),
      ...postConfig,
    };
  });

  return uploadData;
}

/**
 * 构建上报URL
 */
function buildUploadUrl(
  postConfig: TrackingConfig,
  zuid: string,
  mid = 'ACQ02',
  event = 'input_status'
): string {
  let dataAcUrl = config.reportUrl || postConfig.url || '';

  if (!dataAcUrl) {
    console.warn('ACQUISIURL is not configured, upload will fail');
    return '';
  }

  // 处理 URL 参数
  if (dataAcUrl && dataAcUrl.split('=').length === 2) {
    dataAcUrl = dataAcUrl + '&';
  }

  // 预先读取 appid（性能优化）
  const cachedAppid = getSessionStorage('appid') || postConfig.appid || '';

  // 构建完整 URL
  dataAcUrl =
    dataAcUrl +
    `zuid=${encodeURIComponent(zuid)}` +
    `&appid=${encodeURIComponent(cachedAppid)}` +
    `&platform=H5` +
    `&mid=${mid}` +
    `&event=${event}`;

  return dataAcUrl;
}

/**
 * 执行上报（支持自定义上报方法）
 */
function executeUpload(
  url: string,
  uploadData: TrackingData[],
  postConfig: TrackingConfig,
  onSuccess: (data: TrackingData[]) => void,
  onError: (error: any) => void,
  addToRetry = true,
  isRetry = false
): void {
  const uploadType = isRetry ? '[重试]' : '[实时]';
  console.log(`${uploadType} 开始上报，数据: ${uploadData.length} 条`, {
    type: isRetry ? '重试' : '实时',
    dataCount: uploadData.length,
    url: url,
  });

  const handleError = (error: any, method = '') => {
    const methodText = method ? `（${method}）` : '';
    console.warn(`${uploadType} 上报失败${methodText}:`, error?.message || error);

    if (addToRetry && config.retry?.enabled) {
      console.log(`${uploadType} 数据已加入重试队列`, {
        url: url,
        dataCount: uploadData.length,
        addToRetry: addToRetry,
      });
      addToRetryQueue({
        url: url,
        data: uploadData,
        isEncryption: config.isEncryption,
        publicKeys: config.publicKeys,
        privateKeys: config.privateKeys,
      });
    } else {
      if (!config.retry?.enabled) {
        console.log(`${uploadType} 重试机制已关闭，跳过加入重试队列`);
      } else {
        console.log(`${uploadType} 不允许重试，跳过加入重试队列`);
      }
    }

    onError && onError(uploadData);
  };

  const scheduled = scheduleIdle(() => {
    if (postConfig.reportFunction && typeof postConfig.reportFunction === 'function') {
      try {
        postConfig.reportFunction(url, uploadData, postConfig);
        console.log(`${uploadType} 上报成功（自定义方法）`);
        onSuccess && onSuccess(uploadData);
      } catch (error) {
        handleError(error, '自定义方法');
      }
      return;
    }

    postJson(url, uploadData)
      .then(() => {
        console.log(`${uploadType} 上报成功（XHR）`);
        onSuccess && onSuccess(uploadData);
      })
      .catch((error) => {
        handleError(error, 'XHR');
      });
  }, 2000, true);

  if (!scheduled) {
    console.warn(`${uploadType} 浏览器不支持 requestIdleCallback，无法实时上报`);
    if (addToRetry && config.retry?.enabled) {
      console.log(`${uploadType} 数据已加入重试队列`);
      addToRetryQueue({
        url: url,
        data: uploadData,
        isEncryption: config.isEncryption,
        publicKeys: config.publicKeys,
        privateKeys: config.privateKeys,
      });
    }
    onError && onError(uploadData);
  }
}

/**
 * 使用 sendBeacon 上报数据（用于页面卸载时兜底）
 */
export function uploadDataWithBeacon(
  postConfig: TrackingConfig,
  type: 'input' | 'click'
): void {
  if (!config.enabled) {
    return;
  }

  let data: Array<any>;
  let uploadData: TrackingData[];
  let uploadUrl: string;
  const zuid = getStoreUuid(postConfig.zuid);

  if (type === 'input') {
    data = getInputReportData();
    if (!data || data.length === 0) {
      return;
    }
    uploadData = buildUploadData(data, postConfig, 'input_status');
    uploadUrl = buildUploadUrl(postConfig, zuid, 'ACQ02', 'input_status');
  } else {
    data = getButtonReportData();
    if (!data || data.length === 0) {
      return;
    }
    uploadData = buildClickUploadData(data, postConfig);
    uploadUrl = buildUploadUrl(postConfig, zuid, 'ACQ03', 'icon_click');
  }

  if (!uploadUrl) {
    return;
  }

  const beaconOk = sendBeaconJson(uploadUrl, uploadData);
  if (beaconOk) {
    console.log(
      `[页面卸载] ${type === 'input' ? '输入框' : '按钮点击'}数据已通过 sendBeacon 上报`
    );
  } else {
    console.warn(
      `[页面卸载] sendBeacon 不可用，${type === 'input' ? '输入框' : '按钮点击'}数据上报失败`
    );
  }
}

/**
 * 上传输入框数据
 */
export function uploadInputData(postConfig: TrackingConfig): void {
  if (!config.enabled) {
    console.log('[实时] 上报功能已关闭，跳过输入框数据上报');
    return;
  }

  const data = getInputReportData();

  // 如果开启了批量上报，先尝试加入批量队列
  if (config.batchReport?.enabled) {
    const dataCount = data ? data.length : 0;
    const shouldFlush = addInputToBatch(dataCount);

    if (shouldFlush) {
      console.log('[批量上报] 输入框数据达到上报阈值，触发批量上报');
      resetInputBatchCount();
    } else {
      return;
    }
  }

  if (!data || data.length === 0) {
    console.log('[实时] 没有输入框数据，跳过上报');
    return;
  }

  console.log('[实时] 开始处理输入框数据', {
    dataCount: data.length,
    eleIds: data.map((item) => item.eleId),
  });

  // 立即清除缓存（防止重复上报）
  clearAcquisitionData();

  // 构建上传数据
  const uploadData = buildUploadData(data, postConfig, 'input_status');
  const zuid = getStoreUuid(postConfig.zuid);
  const uploadUrl = buildUploadUrl(postConfig, zuid, 'ACQ02', 'input_status');

  if (!uploadUrl) {
    if (config.retry?.enabled) {
      console.warn('Upload URL is empty, data will be added to retry queue');
      addToRetryQueue({
        url: uploadUrl,
        data: uploadData,
        isEncryption: config.isEncryption,
        publicKeys: config.publicKeys,
        privateKeys: config.privateKeys,
      });
    } else {
      console.warn('Upload URL is empty, but retry mechanism is disabled, skipping');
    }
    return;
  }

  // 调试回调
  if (debugCallback) {
    debugCallback(uploadData);
  }

  // 执行上报
  executeUpload(
    uploadUrl,
    uploadData,
    postConfig,
    () => {
      if (postConfig.success) {
        postConfig.success(uploadData);
      }
    },
    () => {
      console.log('[实时] 输入框数据上报失败，数据已加入重试队列（缓存已清除）');
      if (postConfig.error) {
        postConfig.error(uploadData);
      }
    },
    true
  );

  // 其他上报回调
  if (postConfig.otherUpload) {
    postConfig.otherUpload(uploadData);
  }

  // 保存路径
  setSessionStorageOptimized('path', window.location.hash || window.location.pathname);
}

/**
 * 上传按钮点击数据
 */
export function uploadClickData(postConfig: TrackingConfig): void {
  if (!config.enabled) {
    console.log('[实时] 上报功能已关闭，跳过按钮点击上报');
    return;
  }

  const data = getButtonReportData();

  // 如果开启了批量上报，先尝试加入批量队列
  if (config.batchReport?.enabled) {
    const dataCount = data ? data.length : 0;
    const shouldFlush = addClickToBatch(dataCount);

    if (shouldFlush) {
      console.log('[批量上报] 按钮点击数据达到上报阈值，触发批量上报');
      resetClickBatchCount();
    } else {
      return;
    }
  }

  if (!data || data.length === 0) {
    console.log('[实时] 没有按钮点击数据，跳过上报');
    return;
  }

  console.log('[实时] 开始处理按钮点击数据', {
    dataCount: data.length,
    eleIds: data.map((item) => item.eleId),
  });

  // 构建上传数据
  const uploadData = buildClickUploadData(data, postConfig);
  const zuid = getStoreUuid(postConfig.zuid);
  const uploadUrl = buildUploadUrl(postConfig, zuid, 'ACQ03', 'icon_click');

  if (!uploadUrl && !postConfig.reportFunction) {
    if (config.retry?.enabled) {
      console.warn('[实时] Upload URL is empty, button click data will be added to retry queue');
      addToRetryQueue({
        url: uploadUrl || '',
        data: uploadData,
        isEncryption: config.isEncryption,
        publicKeys: config.publicKeys,
        privateKeys: config.privateKeys,
      });
    } else {
      console.warn('[实时] Upload URL is empty, but retry mechanism is disabled, skipping');
    }
    clearAcquisitionClickData();
    if (postConfig.error) {
      postConfig.error(uploadData);
    }
    return;
  }

  // 调试回调
  if (debugCallback) {
    debugCallback(uploadData);
  }

  // 执行上报
  executeUpload(
    uploadUrl || '',
    uploadData,
    postConfig,
    () => {
      clearAcquisitionClickData();
      if (postConfig.success) {
        postConfig.success(uploadData);
      }
    },
    () => {
      clearAcquisitionClickData();
      if (postConfig.error) {
        postConfig.error(uploadData);
      }
    },
    true
  );

  // 其他上报回调
  if (postConfig.otherUpload) {
    postConfig.otherUpload(uploadData);
  }

  // 保存路径
  setSessionStorageOptimized('path', window.location.hash || window.location.pathname);
}
