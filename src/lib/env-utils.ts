/**
 * 环境工具函数
 * 用于获取即席查询API的URL和密钥
 */

/**
 * 获取即席查询API的URL
 * 使用 VITE_API_URL（若设置）或当前主机 + 端口 3007
 */
export function getAdhocQueryUrl(): string {
  const base =
    import.meta.env.VITE_API_URL ||
    `${window.location.protocol}//${window.location.hostname}:80`;
  const baseUrl = base.replace(/\/$/, "");
  return `${baseUrl}/api/admin/query`;
}

/**
 * 获取即席查询API的密钥
 */
export function getAdhocQueryKey(): string {
  const key = import.meta.env.VITE_ADHOC_QUERY_SECRET;
  if (!key) {
    throw new Error("VITE_ADHOC_QUERY_SECRET environment variable is not set");
  }
  return key;
}

/**
 * 获取阿里千问API的密钥
 */
export function getDashScopeApiKey(): string {
  const key = import.meta.env.VITE_DASHSCOPE_API_KEY;
  if (!key) {
    throw new Error("VITE_DASHSCOPE_API_KEY environment variable is not set");
  }
  return key;
}
