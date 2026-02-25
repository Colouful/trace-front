import { useMemo } from 'react';
import { useNavigation } from './useNavigation';

export function useFilterParameters() {
  const {
    query: {
      path,
      referrer,
      title,
      query,
      host,
      os,
      browser,
      device,
      country,
      region,
      city,
      event,
      tag,
      hostname,
      page,
      pageSize,
      search,
      segment,
      cohort,
      // ✅ 添加业务用户信息筛选参数
      user_name,
      tenant_name,
    },
  } = useNavigation();

  return useMemo(() => {
    return {
      path,
      referrer,
      title,
      query,
      host,
      os,
      browser,
      device,
      country,
      region,
      city,
      event,
      tag,
      hostname,
      search,
      segment,
      cohort,
      // ✅ 添加业务用户信息筛选参数
      user_name,
      tenant_name,
    };
  }, [
    path,
    referrer,
    title,
    query,
    host,
    os,
    browser,
    device,
    country,
    region,
    city,
    event,
    tag,
    hostname,
    page,
    pageSize,
    search,
    segment,
    cohort,
    // ✅ 添加业务用户信息筛选参数
    user_name,
    tenant_name,
  ]);
}
