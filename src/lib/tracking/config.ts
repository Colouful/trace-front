/**
 * 埋点监控模块配置
 */

import type { ModuleConfig } from './types';

const defaultConfig: Required<ModuleConfig> = {
  storePrefix: 'tp_tracking_',
  inputStoreKey: 'acquisitionData',
  buttonStoreKey: 'acquisitionClick',
  reportUrl: '',
  enabled: true,
  isEncryption: false,
  publicKeys: '',
  privateKeys: '',
  h5appver: '1.0.0',
  ugidName: 'userGid',
  tokenIdName: 'tokenId',
  tracking: {
    enabledInput: true,
    enabledButton: true,
    enabledRoute: false,
    maxParentLevel: 8,
    inputTypes: ['text', 'tel', 'password', 'email', 'number', 'search', 'url'],
    inputIdType: 'aci',
    buttonIdType: 'acb',
  },
  retry: {
    enabled: true,
    maxRetries: 5,
    retryDelay: 1000,
    maxQueueLength: 100,
    queueKey: 'inputUploadQueue',
    suspendRetryAfterMax: 60 * 60 * 1000, // 1小时
    pollInterval: 5000, // 5秒
  },
  cache: {
    debounceDelay: 200,
    forceSaveInterval: 500,
  },
  batchReport: {
    enabled: false,
    maxCount: 10,
  },
};

let config: Required<ModuleConfig> = { ...defaultConfig };

/**
 * 设置配置
 */
export function setConfig(configObj: Partial<ModuleConfig> = {}) {
  if (configObj.retry) {
    config.retry = { ...config.retry, ...configObj.retry };
  }
  if (configObj.tracking) {
    config.tracking = { ...config.tracking, ...configObj.tracking };
  }
  if (configObj.cache) {
    config.cache = { ...config.cache, ...configObj.cache };
  }
  if (configObj.batchReport) {
    config.batchReport = { ...config.batchReport, ...configObj.batchReport };
  }
  Object.assign(config, {
    ...configObj,
    retry: config.retry,
    tracking: config.tracking,
    cache: config.cache,
    batchReport: config.batchReport,
  });
}

/**
 * 获取配置
 */
export function getConfig(): Required<ModuleConfig> {
  return { ...config };
}

/**
 * 重置配置
 */
export function resetConfig() {
  config = { ...defaultConfig };
}

export { config };

