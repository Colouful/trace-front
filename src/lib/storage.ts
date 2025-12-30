export function setItem(key: string, data: any, session?: boolean) {
  if (typeof window !== 'undefined' && data !== null && data !== undefined) {
    const storage = session ? sessionStorage : localStorage;
    const value = JSON.stringify(data);
    storage.setItem(key, value);
  }
}

export function getItem(key: string, session?: boolean): any {
  if (typeof window !== 'undefined') {
    const storage = session ? sessionStorage : localStorage;
    const value = storage.getItem(key);

    if (value !== 'undefined' && value !== null) {
      try {
        const parsed = JSON.parse(value);
        return parsed;
      } catch {
        console.error(`[storage] 解析失败: ${key}`);
        return null;
      }
    }
  }
  return null;
}

export function removeItem(key: string, session?: boolean) {
  if (typeof window !== 'undefined') {
    return (session ? sessionStorage : localStorage).removeItem(key);
  }
}
