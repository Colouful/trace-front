import { Column, Loading, Text } from '@umami/react-zen';
import { LoginForm } from './LoginForm';
import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApi } from '@/components/hooks';
import { setUser } from '@/store/app';
import { DEFAULT_THEME } from '@/lib/constants';

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { get } = useApi();
  const [isTicketLoading, setIsTicketLoading] = useState(false);

  const handleTicketLogin = useCallback(async (ticket: string) => {
    // 防止重复调用：如果已经在加载中，直接返回
    if (isTicketLoading) {
      return;
    }
    
    setIsTicketLoading(true);
    try {
      const response = await get('/auth/ticket-login', { ticket });
      const { token, userInfo } = response || {};

      if (!token || !userInfo) {
        throw new Error('Invalid response from ticket login');
      }

      // 保存 token
      localStorage.setItem('umami.auth', JSON.stringify(token));

      // 确保登录后使用默认深色主题（如果还没有设置主题）
      if (!localStorage.getItem("zen.theme")) {
        localStorage.setItem("zen.theme", JSON.stringify(DEFAULT_THEME));
        document.documentElement.setAttribute("data-theme", DEFAULT_THEME);
      }

      // 保存用户信息
      setUser(userInfo);

      // 跳转到首页
      const basePath = import.meta.env.VITE_BASE_PATH || '';
      window.location.href = `${basePath}/`;
    } catch (error) {
      console.error('[LoginPage] Ticket login failed:', error);
      setIsTicketLoading(false);
      // 错误时清除 ticket 参数，显示登录表单
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete('ticket');
      navigate(`/login?${newSearchParams.toString()}`, { replace: true });
    }
  }, [get, navigate, searchParams, isTicketLoading]);

  useEffect(() => {
    const ticket = searchParams.get('ticket');
    // 防止重复调用：只有在有 ticket 且不在加载中时才调用
    if (ticket && !isTicketLoading) {
      handleTicketLogin(ticket);
    }
  }, [searchParams, handleTicketLogin, isTicketLoading]);

  if (isTicketLoading) {
    return (
      <Column alignItems="center" justifyContent="center" height="100vh" backgroundColor="2" gap="4">
        <Loading icon="dots" />
        <Text>正在校验免密登录，请稍候...</Text>
      </Column>
    );
  }

  return (
    <Column alignItems="center" height="100vh" backgroundColor="2" paddingTop="12">
      <LoginForm />
    </Column>
  );
}
