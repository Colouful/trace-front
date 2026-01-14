/**
 * 埋点监控 React Hook
 */

import { useEffect, useRef } from 'react';
import trackingModule, { init, flush, destroy, setConfig, getConfig } from '@/lib/tracking';
import type { TrackingConfig, ModuleConfig } from '@/lib/tracking';

/**
 * 使用埋点监控的 Hook
 * @param postConfig 上报配置
 * @param moduleConfig 模块配置（可选）
 */
export function useTracking(
  postConfig: TrackingConfig | null,
  moduleConfig?: Partial<ModuleConfig>
): void {
  const initializedRef = useRef(false);
  const postConfigRef = useRef(postConfig);

  // 更新 ref
  useEffect(() => {
    postConfigRef.current = postConfig;
  }, [postConfig]);

  useEffect(() => {
    // 如果提供了模块配置，先设置配置
    if (moduleConfig) {
      setConfig(moduleConfig);
    }

    // 如果提供了上报配置，初始化追踪
    if (postConfig && !initializedRef.current) {
      init(postConfig);
      initializedRef.current = true;
    }

    // 清理函数
    return () => {
      if (initializedRef.current) {
        // 页面卸载前上报数据
        flush(postConfigRef.current, true);
        // 销毁模块
        destroy();
        initializedRef.current = false;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postConfig?.appid, postConfig?.pageId, postConfig?.path]);
}

/**
 * 手动触发上报的 Hook
 */
export function useTrackingFlush() {
  return (postConfig?: TrackingConfig | null, useBeacon = false) => {
    flush(postConfig, useBeacon);
  };
}

/**
 * 获取埋点监控配置的 Hook
 */
export function useTrackingConfig() {
  return getConfig();
}

