'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Language } from '@/lib/translations';

const LANG_OPTIONS: { code: Language; label: string }[] = [
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'ع' },
];

interface LanguageSwitcherProps {
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  size = 'sm',
  fullWidth = false,
  className = '',
}) => {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      dir="ltr"
      role="group"
      aria-label="Language selector"
      className={`inline-flex items-center rounded-full bg-white/[0.04] border border-white/15 p-0.5 ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      {LANG_OPTIONS.map((opt) => {
        const isActive = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLanguage(opt.code)}
            aria-pressed={isActive}
            className={`${fullWidth ? 'flex-1' : ''} ${
              size === 'sm' ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1 text-[11px]'
            } rounded-full font-mono font-bold tracking-wider transition-all duration-200 cursor-pointer ${
              isActive
                ? 'bg-[#01A8B5] text-[#06090B] shadow-xs'
                : 'text-white/60 hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

export default LanguageSwitcher;
