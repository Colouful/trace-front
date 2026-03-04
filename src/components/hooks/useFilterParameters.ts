import { useMemo } from "react";
import { useNavigation } from "./useNavigation";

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
      userName,
      tenantName,
      user_name,
      tenant_name,
    },
  } = useNavigation();

  return useMemo(() => {
    const resolvedUserName = userName ?? user_name;
    const resolvedTenantName = tenantName ?? tenant_name;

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
      userName: resolvedUserName,
      tenantName: resolvedTenantName,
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
    userName,
    tenantName,
    user_name,
    tenant_name,
  ]);
}
