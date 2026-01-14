/**
 * 埋点监控数据存储模块
 */

import {
  getInputDataCache,
  updateInputDataCache,
  clearInputDataCache,
  getClickDataCache,
  updateClickDataCache,
  clearClickDataCache,
} from './cacheManager';
import type { InputTrackingData, ButtonTrackingData } from './types';

/**
 * 获取输入框采集数据（优先从缓存读取）
 */
export function getAcquisitionData(): Record<string, InputTrackingData> {
  return getInputDataCache();
}

/**
 * 保存输入框采集数据（使用缓存管理器）
 */
export function saveAcquisitionData(
  data: Record<string, InputTrackingData>,
  immediate = false
): void {
  updateInputDataCache(data, immediate);
}

/**
 * 获取按钮采集数据（优先从缓存读取）
 */
export function getAcquisitionClickData(): ButtonTrackingData[] {
  return getClickDataCache();
}

/**
 * 保存按钮采集数据（使用缓存管理器）
 */
export function saveAcquisitionClickData(data: ButtonTrackingData[]): void {
  updateClickDataCache(data, true);
}

/**
 * 获取待上报的输入框数据（从缓存读取）
 */
export function getInputReportData(): Array<InputTrackingData & { mid: string }> {
  const arr: Array<InputTrackingData & { mid: string }> = [];

  const cacheData = getInputDataCache();
  if (cacheData && Object.keys(cacheData).length > 0) {
    Object.keys(cacheData).forEach((eleId) => {
      const storep = cacheData[eleId];
      arr.push({
        ...storep,
        eleId,
        mid: 'ACQ02',
      });
    });
  }

  return arr;
}

/**
 * 获取待上报的按钮数据（从缓存读取）
 */
export function getButtonReportData(): ButtonTrackingData[] {
  const arr: ButtonTrackingData[] = [];

  const cacheData = getClickDataCache();
  if (cacheData && cacheData.length > 0) {
    arr.push(...cacheData);
  }

  return arr;
}

/**
 * 清除输入框采集数据
 */
export function clearAcquisitionData(): void {
  clearInputDataCache();
}

/**
 * 清除按钮采集数据
 */
export function clearAcquisitionClickData(): void {
  clearClickDataCache();
}

