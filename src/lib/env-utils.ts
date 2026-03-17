/**
 * 环境工具函数
 * 用于获取即席查询API的URL和密钥
 */

/** 即席查询 API 密钥（与后端各环境 .env 的 ADHOC_QUERY_SECRET 统一为 local 值） */
const ADHOC_QUERY_SECRET =
  "e1dfb7568f1da3dda12b2b7c9542dfbedc5d64f5fd88615796e99815ff9b50a1";

/**
 * 获取即席查询API的URL
 * 使用 VITE_API_URL（若设置）或相对路径，与 useApi 同源请求一致
 */
export function getAdhocQueryUrl(): string {
  const base = import.meta.env.VITE_API_URL;
  if (!base) {
    return "/api/admin/query";
  }
  const baseUrl = base.replace(/\/$/, "");
  return `${baseUrl}/api/admin/query`;
}

/**
 * 获取即席查询API的密钥
 * 优先使用构建时注入的 VITE_ADHOC_QUERY_SECRET，未配置时回退到默认值
 */
export function getAdhocQueryKey(): string {
  const key = import.meta.env.VITE_ADHOC_QUERY_SECRET;
  return (key && String(key).trim()) || ADHOC_QUERY_SECRET;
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
