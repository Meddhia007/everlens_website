'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';

export const AboutSection: React.FC = () => {
  const { t, language } = useLanguage();

  const stats = [
    { num: t.about.stat1_num, label: t.about.stat1_label },
    { num: t.about.stat2_num, label: t.about.stat2_label },
    { num: t.about.stat3_num, label: t.about.stat3_label },
  ];

  return (
    <section
      id="about"
      className="relative py-20 sm:py-28 lg:py-36 px-4 sm:px-8 lg:px-12 bg-[#0B1013] border-y border-white/[0.07] overflow-hidden"
    >
      {/* Ambient Cyan Glow */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#01A8B5]/10 blur-[140px] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Editorial Manifesto & Pull Quote */}
        <div className="lg:col-span-6 space-y-7 reveal-on-scroll text-start">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/25 text-[#5FD5DF] text-[11px] font-mono tracking-[0.22em] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#01A8B5]" />
            <span>
              {language === 'fr'
                ? 'Notre Philosophie'
                : language === 'ar'
                ? 'فلسفتنا'
                : 'Our Philosophy'}
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white font-medium leading-[1.16] tracking-tight">
            {t.about.title}
          </h2>

          <blockquote className="font-serif italic text-xl sm:text-2xl text-white/90 leading-relaxed border-s-2 border-[#01A8B5] ps-5 sm:ps-6 py-1">
            {t.about.quote}
          </blockquote>
        </div>

        {/* Right: Studio Narrative + Glassmorphic Metric Cards */}
        <div className="lg:col-span-6 space-y-8 reveal-stagger text-left">
          <p className="text-sm sm:text-base text-white/70 font-sans leading-[1.85]">
            {t.about.desc}
          </p>

          <div className="grid grid-cols-3 gap-3 sm:gap-5 pt-2">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="group p-4 sm:p-6 rounded-2xl bg-[#111619]/90 border border-white/[0.08] hover:border-[#01A8B5]/45 transition-all duration-300 hover:-translate-y-1 shadow-[0_12px_30px_rgba(0,0,0,0.35)]"
              >
                <b className="font-serif text-2xl sm:text-4xl font-semibold text-[#01A8B5] block leading-none tracking-tight group-hover:text-[#1CC0CD] transition-colors">
                  {stat.num}
                </b>
                <span className="block mt-2.5 text-[11px] sm:text-xs font-sans text-white/60 leading-snug">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
