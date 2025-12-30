import { Loading } from '@umami/react-zen';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import { setClientAuthToken } from '@/lib/client';

export function SSOPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const url = searchParams.get('url');
  const token = searchParams.get('token');

  useEffect(() => {
    if (url && token) {
      setClientAuthToken(token);

      navigate(url);
    }
  }, [navigate, url, token]);

  return <Loading placement="absolute" />;
}
