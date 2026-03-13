import type { ImgHTMLAttributes } from 'react';
import logo from '@/assets/login/logo-small.png';

const SvgLogo = (props: ImgHTMLAttributes<HTMLImageElement>) => (
  <img
    src={logo}
    alt="Logo"
    width={20}
    height={20}
    {...props}
  />
);
export default SvgLogo;
