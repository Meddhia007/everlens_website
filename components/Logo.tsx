'use client';

import React from 'react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface LogoProps {
  href?: string;
  size?: 'sm' | 'md' | 'lg' | 'display';
  theme?: 'default' | 'on-dark';
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  href = '/',
  size = 'md',
  theme = 'on-dark',
  className,
}) => {
  const sizeMap = {
    sm: 'h-11 sm:h-12',
    md: 'h-14 sm:h-16',
    lg: 'h-16 sm:h-20',
    display: 'h-24 sm:h-28',
  };

  const selectedHeight = sizeMap[size];

  const logoSrc = theme === 'default' ? '/dna-logo-dark.png' : '/dna-logo.png';

  const content = (
    <div
      className={twMerge(
        clsx(
          'inline-flex items-center select-none group',
          className
        )
      )}
    >
      <img
        src={logoSrc}
        alt="DNA Weddings"
        className={clsx(
          selectedHeight,
          'w-auto object-contain transition-transform duration-300 group-hover:scale-105'
        )}
      />
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
        aria-label="DNA Weddings Home"
      >
        {content}
      </Link>
    );
  }

  return content;
};

export default Logo;
