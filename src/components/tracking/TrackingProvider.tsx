/**
 * 埋点监控 Provider 组件
 */

import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useTracking } from '@/components/hooks/useTracking';
import trackingModule from '@/lib/tracking';
import type { TrackingConfig, ModuleConfig } from '@/lib/tracking';

export interface TrackingProviderProps {
  /** 是否启用埋点监控 */
  enabled?: boolean;
  /** 应用ID */
  appid?: string;
  /** 用户ID */
  zuid?: string;
  /** 上报URL */
  reportUrl?: string;
  /** 模块配置 */
  moduleConfig?: Partial<ModuleConfig>;
  /** 自定义上报配置 */
  customConfig?: Partial<TrackingConfig>;
}

/**
 * 埋点监控 Provider
 * 在应用根组件中使用，自动初始化埋点监控
 */
export function TrackingProvider({
  enabled = true,
  appid,
  zuid,
  reportUrl,
  moduleConfig,
  customConfig,
  children,
}: React.PropsWithChildren<TrackingProviderProps>) {
  const location = useLocation();

  // 构建上报配置
  const postConfig: TrackingConfig | null = useMemo(() => {
    if (!enabled) {
      return null;
    }

    if (!appid || !reportUrl) {
      console.warn('[埋点监控] appid 或 reportUrl 未配置，埋点监控将不会启动');
      return null;
    }

    return {
      appid,
      pageId: location.pathname,
      path: location.pathname,
      zuid,
      url: reportUrl,
      ...customConfig,
    };
  }, [enabled, appid, zuid, reportUrl, location.pathname, customConfig]);

  // 初始化埋点监控
  useTracking(postConfig, moduleConfig);

  // 当路径变化时，更新 pageId
  useEffect(() => {
    if (postConfig && enabled) {
      // 路径变化时，可以手动触发一次上报
      // trackingModule.flush(postConfig);
    }
  }, [location.pathname, postConfig, enabled]);

  return <>{children}</>;
}

