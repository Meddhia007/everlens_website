'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';

export const MarqueeStrip: React.FC = () => {
  const { language } = useLanguage();

  const items =
    language === 'fr'
      ? [
          'DNA WEDDINGS',
          'CINÉMATOGRAPHIE',
          'PHOTOGRAPHIE ARTISTIQUE',
          'MARIAGE & WTEYA',
          'HENNA & TRADITIONS',
          'VIDÉOGRAPHIE AÉRIENNE',
          'PHOTOBOOK',
          'TOUTE LA TUNISIE',
        ]
      : language === 'ar'
      ? [
          'DNA WEDDINGS',
          'تصوير سينمائي',
          'تصوير فوتوغرافي فني',
          'الزفاف والوطية',
          'الحنّة والتقاليد التونسية',
          'تصوير فيديو جوي',
          'فوتوبوك',
          'كامل تراب الجمهورية التونسية',
        ]
      : [
          'DNA WEDDINGS',
          'CINEMATOGRAPHY',
          'ARTISTIC PHOTOGRAPHY',
          'MARIAGE & WTEYA',
          'HENNA & HERITAGE',
          'AERIAL VIDEOGRAPHY',
          'PHOTOBOOK',
          'ALL ACROSS TUNISIA',
        ];

  const loop = [...items, ...items];

  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className="w-full bg-[#0D1317] border-y border-[#01A8B5]/25 py-3.5 sm:py-4 relative z-10 overflow-hidden select-none pointer-events-none"
    >
      <div
        className="flex items-center whitespace-nowrap w-max"
        style={{ animation: 'marquee 34s linear infinite' }}
      >
        {loop.map((text, idx) => (
          <div key={idx} className="inline-flex items-center">
            <span className="text-[11px] sm:text-xs font-mono font-semibold tracking-[0.26em] text-white/80 uppercase px-6 sm:px-8">
              {text}
            </span>
            <span className="text-[#01A8B5] text-xs">✦</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarqueeStrip;
