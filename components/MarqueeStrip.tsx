'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';

export const MarqueeStrip: React.FC = () => {
  const { language } = useLanguage();

  const items =
    language === 'fr'
      ? [
          'DNA WEDDINGS',
          'CINÉMATOGRAPHIE 4K',
          'PHOTOGRAPHIE ÉDITORIALE',
          'MARIAGE & WTEYA',
          'HENNA & TRADITIONS',
          'DRONE AÉRIEN 5.1K',
          'ALBUMS HAUTE COUTURE',
          'TUNISIE & DESTINATION',
        ]
      : language === 'ar'
      ? [
          'DNA WEDDINGS',
          'سينما 4K احترافية',
          'تصوير فوتوغرافي فني',
          'الزفاف والوطية',
          'الحنّة والتقاليد التونسية',
          'تصوير جوي درون 5.1K',
          'ألبومات فاخرة',
          'تونس والعالم',
        ]
      : [
          'DNA WEDDINGS',
          '4K CINEMATOGRAPHY',
          'EDITORIAL PHOTOGRAPHY',
          'MARIAGE & WTEYA',
          'HENNA & HERITAGE',
          '5.1K AERIAL CINEMA',
          'HEIRLOOM ALBUMS',
          'TUNISIA & DESTINATION',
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
