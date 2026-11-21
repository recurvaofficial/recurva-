import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  height?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 26, height }) => {
  const h = height || size;

  return (
    <a
      href="#hero"
      className={`inline-flex items-center text-decoration-none focus-visible:outline-none ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        textDecoration: 'none',
      }}
      aria-label="recurva home"
    >
      <img
        src="/logo.png"
        alt="recurva"
        className="logo-img-dark"
        style={{
          height: `${h}px`,
          width: 'auto',
          objectFit: 'contain',
        }}
      />
      <img
        src="/logo-light.png"
        alt="recurva"
        className="logo-img-light"
        style={{
          height: `${h}px`,
          width: 'auto',
          objectFit: 'contain',
        }}
      />
    </a>
  );
};
