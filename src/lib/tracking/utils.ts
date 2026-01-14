/**
 * 埋点监控工具函数
 */

import { config } from './config';

/**
 * 判断值是否为空
 */
export function isNullOrEmpty(value: any): boolean {
  return (
    value == null ||
    value === undefined ||
    value === '' ||
    value === 'null' ||
    value === 'undefined' ||
    typeof value === 'undefined'
  );
}

/**
 * 获取对象类型
 */
export function getObjectType(param: any): string {
  return Object.prototype.toString.call(param);
}

/**
 * 设置 Cookie
 */
export function setCookie(name: string, value: string, days: number = 3000): void {
  if (typeof document === 'undefined') return;

  const fullName = config.storePrefix + name;
  const exp = new Date();
  exp.setTime(exp.getTime() + days * 24 * 60 * 60 * 1000);

  document.cookie = `${fullName}=${encodeURIComponent(value)};expires=${exp.toUTCString()};path=/`;
}

/**
 * 获取 Cookie
 */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined' || !name) return null;

  const fullName = config.storePrefix + name;
  const reg = new RegExp(`(^| )${fullName}=([^;]*)(;|$)`);
  const arr = document.cookie.match(reg);

  if (arr) {
    return decodeURIComponent(arr[2]);
  }
  return null;
}

/**
 * 删除 Cookie
 */
export function delCookie(name: string): void {
  setCookie(name, '', -1);
}

/**
 * 格式化时间为 yyyy-MM-dd hh:mm:ss
 */
export function formatDateTime(timestamp: number | Date): string {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * 检测平台类型
 */
export function getPlatform(): 'ios' | 'android' | 'h5' | 'pc' {
  if (typeof window === 'undefined') return 'pc';

  const ua = window.navigator.userAgent.toLowerCase();

  if (/iphone|ipad|ipod/i.test(ua)) {
    return 'ios';
  }

  if (/android/i.test(ua)) {
    return 'android';
  }

  if (/mobile|tablet/i.test(ua)) {
    return 'h5';
  }

  return 'pc';
}

/**
 * 设置 LocalStorage
 */
export function setLocalStorage(key: string, value: string): void {
  if (typeof window === 'undefined' || !key) return;
  localStorage.setItem(config.storePrefix + key, value);
}

/**
 * 获取 LocalStorage
 */
export function getLocalStorage(key: string): string | null {
  if (typeof window === 'undefined' || !key) return null;
  return localStorage.getItem(config.storePrefix + key);
}

/**
 * 设置 SessionStorage
 */
export function setSessionStorage(key: string, value: string): void {
  if (typeof window === 'undefined' || !key) return;
  sessionStorage.setItem(config.storePrefix + key, value);
}

/**
 * 获取 SessionStorage
 */
export function getSessionStorage(key: string): string | null {
  if (typeof window === 'undefined' || !key) return null;
  const temp = sessionStorage.getItem(config.storePrefix + key);
  return isNullOrEmpty(temp) ? null : temp;
}

/**
 * 生成会话ID
 */
export function getSessionId(): string {
  if (typeof window === 'undefined') return '';

  let sessionId = getSessionStorage('sessionId');
  if (!sessionId) {
    sessionId = createUUID();
    setSessionStorage('sessionId', sessionId);
  }
  return sessionId || '';
}

/**
 * 生成 UUID
 */
function createUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * 生成 MD5 风格的随机字符串
 */
export function createMd5(): string {
  return 'xxxxxxxxxxxxxxxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * 生成用户 ID (ZUID)
 */
export function getStoreUuid(str?: string): string {
  let uuid = getLocalStorage('ZUID') || getCookie('ZUID');

  if (str) {
    uuid = str;
    setLocalStorage('ZUID', uuid);
    setCookie('ZUID', uuid);
  } else {
    if (!uuid) {
      uuid = createUUID();
      setLocalStorage('ZUID', uuid);
      setCookie('ZUID', uuid);
    }
  }

  return uuid || '';
}

/**
 * 生成 32 位 UUID (TokenId)
 */
export function createTokenId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'
    .replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    })
    .toUpperCase();
}

/**
 * 根据指定字符串生成唯一ID，长度为32位
 */
export function createUniqueId(
  appid = '',
  eleId = '',
  event = '',
  val = '',
  clickTime = ''
): string {
  const inputStr = [appid || '', eleId || '', event || '', val || '', clickTime || ''].join('|');

  if (!inputStr || inputStr === '||||') {
    return createMd5();
  }

  function djb2Hash(str: string, seed = 5381): number {
    let hash = seed;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) + hash + str.charCodeAt(i);
      hash = hash & 0xffffffff;
    }
    return hash >>> 0;
  }

  const hash1 = djb2Hash(inputStr, 5381);
  const hash2 = djb2Hash(inputStr, 131);
  const hash3 = djb2Hash(inputStr, 31);
  const hash4 = djb2Hash(inputStr, 7);

  const hex1 = hash1.toString(16).padStart(8, '0');
  const hex2 = hash2.toString(16).padStart(8, '0');
  const hex3 = hash3.toString(16).padStart(8, '0');
  const hex4 = hash4.toString(16).padStart(8, '0');

  return (hex1 + hex2 + hex3 + hex4).substring(0, 32);
}

