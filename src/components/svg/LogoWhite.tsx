import type { ImgHTMLAttributes } from 'react';
import logoWhite from '@/assets/logo-white.png';

const SvgLogoWhite = (props: ImgHTMLAttributes<HTMLImageElement>) => (
  <img
    src={logoWhite}
    alt="Logo"
    width={20}
    height={20}
    {...props}
  />
);
export default SvgLogoWhite;
