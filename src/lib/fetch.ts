import { buildPath } from '@/lib/url';

export interface ErrorResponse {
  error: {
    status: number;
    message: string;
    code?: string;
  };
}

export interface FetchResponse {
  ok: boolean;
  status: number;
  data?: any;
  error?: ErrorResponse;
}

export async function request(
  method: string,
  url: string,
  body?: string,
  headers: object = {},
): Promise<FetchResponse> {
  try {
    const res = await fetch(url, {
      method,
      cache: 'no-cache',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...headers,
      },
      body,
    });

    let data;
    try {
      data = await res.json();
    } catch {
      // 如果响应不是JSON，返回空对象
      data = {};
    }

    return {
      ok: res.ok,
      status: res.status,
      data,
    };
  } catch (error) {
    // 网络错误或其他错误
    return {
      ok: false,
      status: 0,
      error: {
        error: {
          status: 0,
          message: error instanceof Error ? error.message : 'Network error',
        },
      },
    };
  }
}

export async function httpGet(path: string, params: object = {}, headers: object = {}) {
  return request('GET', buildPath(path, params), undefined, headers);
}

export async function httpDelete(path: string, params: object = {}, headers: object = {}) {
  return request('DELETE', buildPath(path, params), undefined, headers);
}

export async function httpPost(path: string, params: object = {}, headers: object = {}) {
  return request('POST', path, JSON.stringify(params), headers);
}

export async function httpPut(path: string, params: object = {}, headers: object = {}) {
  return request('PUT', path, JSON.stringify(params), headers);
}
