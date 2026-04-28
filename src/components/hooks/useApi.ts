import { useMutation, useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { getClientAuthToken, removeClientAuthToken } from "@/lib/client";
import { SHARE_TOKEN_HEADER } from "@/lib/constants";
import {
  type FetchResponse,
  httpDelete,
  httpGet,
  httpPost,
  httpPut,
} from "@/lib/fetch";
import { useApp, setUser } from "@/store/app";

const selector = (state: {
  shareToken: { websiteId?: string; token?: string } | null;
}) => state.shareToken;

async function handleResponse(res: FetchResponse): Promise<any> {
  const responseData = res?.data || {};
  
  // 检查响应中的 code 字段，如果 code !== 0，视为错误
  // 后端可能返回：{ code: -1, data: {}, message: "验证码错误", ... }
  const responseCode = responseData?.code;
  const isErrorByCode = responseCode !== undefined && responseCode !== 0 && responseCode !== '0';
  
  if (!res.ok || isErrorByCode) {
    const errorData = responseData;
    // 后端可能返回两种格式的错误：
    // 1. { error: { message, code, status } }
    // 2. { message, code, timestamp, path } (NestJS统一错误格式)
    let message = "请求失败";
    let code: string | number | undefined;
    let status = res.status;

    if (errorData?.error) {
      // 格式1: { error: { message, code, status } }
      message = errorData.error.message || message;
      code = errorData.error.code;
      status = errorData.error.status || status;
    } else if (errorData?.message) {
      // 格式2: { message, code, timestamp, path }
      message = errorData.message;
      code = errorData.code;
    }

    // 处理认证错误：清除 token 并跳转到登录页
    // 注意：403 可能是认证错误，也可能是业务逻辑错误（如 Invalid metric type）
    // 需要根据错误消息判断是否是真正的认证错误
    const messageLower = message?.toLowerCase() || '';
    
    // 业务逻辑错误的关键词（这些不应该清除 token）
    const businessLogicErrorKeywords = [
      'invalid metric type',
      'invalid type',
      'invalid parameter',
      'invalid request',
      'bad request',
      'not found',
      'validation',
    ];
    
    // 认证错误的关键词
    const authErrorKeywords = [
      'unauthorized',
      'forbidden',
      'access denied',
      'permission',
      'token',
      'authentication',
      'authorization',
      'login',
    ];
    
    const isBusinessLogicError = status === 403 && 
      businessLogicErrorKeywords.some(keyword => messageLower.includes(keyword));
    
    const isAuthError = status === 401 || 
      (status === 403 && !isBusinessLogicError && 
       authErrorKeywords.some(keyword => messageLower.includes(keyword)));
    
    // 如果 403 且没有匹配到任何关键词，默认认为是认证错误（保守策略）
    const shouldClearAuth = status === 401 || 
      (status === 403 && !isBusinessLogicError);

    if (shouldClearAuth) {
      console.warn('[useApi] 🔴 AUTH ERROR DETECTED:', {
        status,
        message,
        code,
        isBusinessLogicError,
        isAuthError,
        pathname: window.location.pathname,
        url: res?.url || 'unknown',
        timestamp: new Date().toISOString(),
      });

      // 清除认证信息
      removeClientAuthToken();
      setUser(null);
      console.log('[useApi] Token and user cleared');

      // 跳转到登录页（避免在登录页、SSO(单点登录) 页和分享页跳转）
      const basePath = import.meta.env.VITE_BASE_PATH || "";
      const ssoPath = `${basePath}/sso`.replace(/\/+/g, "/");
      if (
        !window.location.pathname.includes("/login") &&
        window.location.pathname !== ssoPath &&
        !window.location.pathname.includes("/share/")
      ) {
        const loginUrl = `${basePath}/login`;
        console.warn('[useApi] 🔴 REDIRECTING TO LOGIN from useApi:', loginUrl);
        window.location.href = loginUrl;
      } else {
        console.log('[useApi] Skipping redirect: already on login/share page');
      }
    } else if (isBusinessLogicError) {
      // 业务逻辑错误，只记录日志，不清除 token
      console.warn('[useApi] ⚠️ Business logic error (403):', {
        status,
        message,
        code,
        pathname: window.location.pathname,
        url: res?.url || 'unknown',
        timestamp: new Date().toISOString(),
        note: 'This is a business logic error, not an auth error. Token will not be cleared.',
      });
    }
    
    console.log("[useApi] error=====", message, code, status, {
      url: res?.url || 'unknown',
      pathname: window.location.pathname,
      isBusinessLogicError,
    });
    const error = Object.assign(new Error(message), { code, status });
    return Promise.reject(error);
  }

  // 后端响应格式：{ data: ..., code: 0, message: '请求成功' }
  // 需要返回 data 字段
  return Promise.resolve(res.data?.data ?? res.data);
}

export function useApi() {
  const shareToken = useApp(selector);
  const basePath = import.meta.env.VITE_BASE_PATH || "";
  const apiUrl = import.meta.env.VITE_API_URL || "";

  const getUrl = (url: string) => {
    // 如果已经是完整URL，直接返回
    if (url.startsWith("http")) {
      return url;
    }
    // 如果配置了 API_URL，使用配置的地址（适用于跨域或指定后端地址）
    if (apiUrl) {
      return `${apiUrl}/api${url}`;
    }
    // 如果没有配置 API_URL，使用相对路径（自动使用当前域名）
    // 这样在生产环境中会自动使用当前域名，不需要配置
    return `/api${url}`;
  };

  const getHeaders = (headers: any = {}) => {
    const token = getClientAuthToken();
    const defaultHeaders: Record<string, string> = {
      [SHARE_TOKEN_HEADER]: shareToken?.token || "",
    };

    // 只有在token存在且是字符串时才添加Authorization头
    if (token && typeof token === "string") {
      defaultHeaders.authorization = `Bearer ${token}`;
    }

    return { ...defaultHeaders, ...headers };
  };

  return {
    get: useCallback(
      async (url: string, params: object = {}, headers: object = {}) => {
        return httpGet(getUrl(url), params, getHeaders(headers)).then(
          handleResponse
        );
      },
      [shareToken?.token]
    ),

    post: useCallback(
      async (url: string, params: object = {}, headers: object = {}) => {
        return httpPost(getUrl(url), params, getHeaders(headers)).then(
          handleResponse
        );
      },
      [shareToken?.token]
    ),

    put: useCallback(
      async (url: string, params: object = {}, headers: object = {}) => {
        return httpPut(getUrl(url), params, getHeaders(headers)).then(
          handleResponse
        );
      },
      [shareToken?.token]
    ),

    del: useCallback(
      async (url: string, params: object = {}, headers: object = {}) => {
        return httpDelete(getUrl(url), params, getHeaders(headers)).then(
          handleResponse
        );
      },
      [shareToken?.token]
    ),
    useQuery,
    useMutation,
  };
}
