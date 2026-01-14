/**
 * 埋点监控传输层
 * - 优先使用 requestIdleCallback，不支持时使用 setTimeout 作为兜底
 * - 优先 sendBeacon，其次 XHR
 */

/**
 * 调度执行函数（优先使用 requestIdleCallback，不支持时使用 setTimeout 作为兜底）
 */
export function scheduleIdle(
  fn: () => void,
  timeout = 2000,
  fallbackToSetTimeout = true
): boolean {
  if (typeof window === 'undefined') {
    if (fallbackToSetTimeout) {
      setTimeout(() => fn(), 0);
      return true;
    }
    return false;
  }

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => fn(), { timeout });
    return true;
  }

  if (fallbackToSetTimeout) {
    setTimeout(() => fn(), 0);
    return true;
  }

  return false;
}

/**
 * 使用 sendBeacon 发送 JSON（如果不支持则返回 false）
 */
export function sendBeaconJson(url: string, data: any): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') {
    return false;
  }
  try {
    const blob = new Blob([JSON.stringify(data)], {
      type: 'application/json; charset=UTF-8',
    });
    return navigator.sendBeacon(url, blob);
  } catch (e) {
    return false;
  }
}

/**
 * XHR POST JSON（Promise）
 */
export function postJson(url: string, data: any, timeoutMs = 40000): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', url, true);
      xhr.setRequestHeader('Content-Type', 'application/json;charset=UTF-8');
      xhr.setRequestHeader('Accept', 'application/json, text/plain, */*');
      xhr.timeout = timeoutMs;

      xhr.onerror = () => reject(new Error('xhr.onerror'));
      xhr.ontimeout = () => reject(new Error('xhr.ontimeout'));
      xhr.onabort = () => reject(new Error('xhr.onabort'));

      xhr.onreadystatechange = () => {
        if (xhr.readyState !== 4) return;
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(xhr.responseText || '');
          return;
        }
        reject(new Error(`xhr.status.${xhr.status}`));
      };

      xhr.send(JSON.stringify(data));
    } catch (e) {
      reject(e);
    }
  });
}

