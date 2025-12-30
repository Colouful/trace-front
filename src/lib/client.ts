import { getItem, removeItem, setItem } from '@/lib/storage';
import { AUTH_TOKEN } from './constants';

export function getClientAuthToken() {
  const token = getItem(AUTH_TOKEN);
  // 确保返回的是字符串，而不是null或undefined
  return token && typeof token === 'string' ? token : null;
}

export function setClientAuthToken(token: string) {
  setItem(AUTH_TOKEN, token);
}

export function removeClientAuthToken() {
  removeItem(AUTH_TOKEN);
}
