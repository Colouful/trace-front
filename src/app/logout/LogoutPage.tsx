'use client';
import { useEffect } from 'react';
import { useApi } from '@/components/hooks';
import { removeClientAuthToken } from '@/lib/client';
import { setUser } from '@/store/app';

export function LogoutPage() {
  const { post } = useApi();

  useEffect(() => {
    async function logout() {
      try {
        // 先尝试调用退出API（即使失败也要继续退出流程）
        await post('/auth/logout');
      } catch (error) {
        // 忽略API错误（401等），继续退出流程
        // 退出接口可能因为token过期返回401，这是正常的
      }
      
      // 无论API调用成功与否，都清除本地认证信息并跳转
      removeClientAuthToken();
      setUser(null);
      
      // 跳转到登录页面
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
      window.location.href = `${basePath}/login`;
    }

    logout();
  }, [post]);

  return null;
}
