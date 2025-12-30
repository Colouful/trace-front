import { useEffect, useState } from 'react';
import { setUser, useApp } from '@/store/app';
import { useApi } from '../useApi';
import { getClientAuthToken } from '@/lib/client';

const selector = (state: { user: any }) => state.user;

export function useLoginQuery() {
  const { post, useQuery } = useApi();
  const user = useApp(selector);
  // 使用 state 来跟踪 token，确保 token 变化时能够触发重新查询
  const [token, setToken] = useState<string | null>(() => getClientAuthToken());

  // 监听 token 变化，确保 token 更新时能够触发重新查询
  useEffect(() => {
    const checkToken = () => {
      const currentToken = getClientAuthToken();
      if (currentToken !== token) {
        setToken(currentToken);
      }
    };

    // 监听 storage 事件（跨标签页同步）
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'umami.auth') {
        checkToken();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // 定期检查 token（处理同标签页内的变化），间隔改为 500ms，减少频率
    const interval = setInterval(checkToken, 500);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [token]);

  const query = useQuery({
    queryKey: ['login', token], // 将 token 加入 queryKey，token 变化时会重新查询
    queryFn: async () => {
      try {
        // 再次读取 token，确保使用最新的 token
        const currentToken = getClientAuthToken();
        if (!currentToken) {
          setUser(null);
          return null;
        }
        
        // 清除登录调试信息（如果存在）
        sessionStorage.removeItem('__login_debug__');
        
        // 只从 /auth/verify 接口获取用户信息，确保数据来源正确
        const data = await post('/auth/verify');
        
        // 验证返回的数据是否包含必要的字段（确保是用户验证响应，而不是其他接口的响应）
        if (data && typeof data === 'object' && 'id' in data && 'username' in data) {
          // 直接更新用户状态，允许账号切换
          // 如果用户已经登录但ID不同，说明是账号切换，应该更新
          setUser(data);
          return data;
        }
        // 如果数据格式不正确，返回当前用户（如果存在），不清除用户状态
        return user || null;
      } catch (error: any) {
        console.error('[useLoginQuery] 查询用户信息失败:', error);
        // 如果验证失败（401/403），清除用户信息
        if (error?.status === 401 || error?.status === 403) {
          setUser(null);
        }
        throw error;
      }
    },
    enabled: !!token, // 只要有 token 就查询，即使已有用户（允许账号切换）
    retry: false, // 不重试，避免多次请求
    // 只在首次挂载时查询，后续使用缓存（多个组件共享同一个查询）
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // 使用缓存，5分钟内数据是新鲜的，不会重复查询
    staleTime: 5 * 60 * 1000, // 5分钟
    gcTime: 10 * 60 * 1000, // 缓存保留10分钟
  });

  return { user, setUser, ...query };
}
