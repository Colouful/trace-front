import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Loading, Text } from '@umami/react-zen';
import { useApi } from '@/components/hooks/useApi';

export function LinkRedirectPage() {
  const { slug } = useParams<{ slug: string }>();
  const { get } = useApi();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setError('Invalid link');
      return;
    }

    // 直接重定向到后端 API，后端会返回 302 重定向到目标 URL
    // 使用 window.location.href 让浏览器跟随重定向
    const apiUrl = import.meta.env.VITE_API_URL || '';
    const redirectUrl = apiUrl ? `${apiUrl}/api/links/q/${slug}` : `/api/links/q/${slug}`;
    
    // 使用 window.location.href 进行重定向，这样会触发完整的 HTTP 请求
    // 后端会返回 302 重定向到目标 URL，浏览器会自动跟随
    window.location.href = redirectUrl;
  }, [slug]);

  if (error) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <Text>{error}</Text>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <Loading />
      <Text style={{ marginTop: '10px', display: 'block' }}>正在跳转...</Text>
    </div>
  );
}

