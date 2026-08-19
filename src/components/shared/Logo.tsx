import { Link } from 'react-router-dom';

type LogoProps = {
  variant?: 'full' | 'mark';
  theme?: 'light' | 'dark';
  className?: string;
  linked?: boolean;
};

export function Logo({ variant = 'full', theme = 'light', className = '', linked = false }: LogoProps) {
  const src = variant === 'mark'
    ? '/forva-mark-v4.png'
    : theme === 'dark' ? '/forva-logo-light.png' : '/forva-logo-dark.png';
  const image = (
    <img
      src={src}
      alt="FORVA PropTech"
      className={`forva-logo-img ${variant === 'mark' ? 'forva-logo-mark' : 'forva-logo-full'} ${className}`}
      draggable={false}
    />
  );
  if (!linked) return image;
  return <Link to="/" className={className} aria-label="FORVA PropTech home">{image}</Link>;
}
