import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/components/hooks';
import { removeClientAuthToken } from '@/lib/client';
import { setUser } from '@/store/app';

export function LogoutPage() {
  const { post } = useApi();
  const queryClient = useQueryClient();

  useEffect(() => {
    async function logout() {
      try {
        // 先尝试调用退出API（即使失败也要继续退出流程）
        await post('/auth/logout');
      } catch (error) {
        // 忽略API错误（401等），继续退出流程
        // 退出接口可能因为token过期返回401，这是正常的
      }
      
      // 清除 React Query 缓存，确保下次登录时不会使用旧数据
      queryClient.clear();
      
      // 无论API调用成功与否，都清除本地认证信息并跳转
      removeClientAuthToken();
      setUser(null);
      
      // 跳转到登录页面
      const basePath = import.meta.env.VITE_BASE_PATH || '';
      window.location.href = `${basePath}/login`;
    }

    logout();
  }, [post, queryClient]);

  return null;
}
