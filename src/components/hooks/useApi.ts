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

    // 处理 401 未授权错误：清除 token 并跳转到登录页
    if (status === 401 || status === 403) {
      // 清除认证信息
      removeClientAuthToken();
      setUser(null);

      // 跳转到登录页（避免在登录页和分享页跳转）
      if (
        !window.location.pathname.includes("/login") &&
        !window.location.pathname.includes("/share/")
      ) {
        const basePath = import.meta.env.VITE_BASE_PATH || "";
        window.location.href = `${basePath}/login`;
      }
    }
    console.log("error=====", message, code, status);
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
