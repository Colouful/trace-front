import { useContext } from 'react';
import { PixelContext } from '@/app/(main)/pixels/PixelProvider';
import type { Pixel } from '@/types/models';

export function usePixel(): Pixel {
  const pixel = useContext(PixelContext);
  if (!pixel) {
    throw new Error('usePixel must be used within PixelProvider');
  }
  return pixel;
}
