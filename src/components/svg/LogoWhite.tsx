import type { ImgHTMLAttributes } from 'react';
import logoSmall from '@/assets/login/logo-small.png';

const SvgLogoWhite = (props: ImgHTMLAttributes<HTMLImageElement>) => (
  <img
    src={logoSmall}
    alt="Logo"
    width={20}
    height={20}
    {...props}
  />
);
export default SvgLogoWhite;
