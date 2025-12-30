import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

export function PixelTrackPage() {
  const { slug } = useParams<{ slug: string }>();

  useEffect(() => {
    if (!slug) {
      return;
    }

        // 直接请求后端 API，后端会返回 1x1 透明 GIF 图片
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const pixelUrl = apiUrl ? `${apiUrl}/api/pixels/p/${slug}` : `/api/pixels/p/${slug}`;
    
    // 创建一个隐藏的 img 标签来加载像素图片
    const img = new Image();
    img.src = pixelUrl;
    img.style.display = 'none';
    document.body.appendChild(img);
    
    // 加载完成后移除图片元素
    img.onload = () => {
      document.body.removeChild(img);
    };
    
    img.onerror = () => {
      document.body.removeChild(img);
    };
  }, [slug]);

  // 像素追踪是静默的，不显示任何内容
  return null;
}

