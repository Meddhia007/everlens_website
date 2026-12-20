'use client';

import React from 'react';
import { ArrowDown, ArrowUpRight, Play } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export const Hero: React.FC = () => {
  const { t, language } = useLanguage();

  const handleScrollToPortfolio = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById('work') || document.getElementById('portfolio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', '#work');
    }
  };

  return (
    <section className="relative min-h-[100svh] overflow-hidden flex flex-col justify-end text-left select-none pt-32 sm:pt-36 pb-14 sm:pb-20 bg-[#090C0E]">
      {/* Ambient Animated Ken Burns Cinematic Backdrop */}
      <div
        className="absolute -inset-[5%] z-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 72% 24%, rgba(1, 168, 181, 0.22) 0%, #0E1519 46%, #070A0C 100%)',
          animation: 'kenburns 22s ease-in-out infinite alternate',
        }}
      >
        <img
          src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2400&q=80"
          alt="DNA Weddings cinematic backdrop"
          className="w-full h-full object-cover opacity-25 mix-blend-luminosity scale-105"
        />
      </div>

      {/* Deep Obsidian Cinematic Vignette & Cyan Rim Glow */}
      <div
        className="absolute inset-0 z-1 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(9,12,14,0.45) 0%, rgba(9,12,14,0.55) 45%, rgba(9,12,14,0.96) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -top-32 right-[-10%] w-[520px] h-[520px] rounded-full bg-[#01A8B5]/15 blur-[130px] pointer-events-none z-1"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[-120px] left-[-10%] w-[460px] h-[460px] rounded-full bg-[#01A8B5]/10 blur-[120px] pointer-events-none z-1"
      />

      {/* Subtle Cinema Viewfinder Corner Reticles */}
      <div className="hidden lg:block absolute inset-x-10 inset-y-24 z-1 pointer-events-none opacity-35" aria-hidden="true">
        <div className="absolute top-0 left-0 w-7 h-7 border-t border-l border-[#01A8B5]/60" />
        <div className="absolute top-0 right-0 w-7 h-7 border-t border-r border-[#01A8B5]/60" />
        <div className="absolute bottom-0 left-0 w-7 h-7 border-b border-l border-white/25" />
        <div className="absolute bottom-0 right-0 w-7 h-7 border-b border-r border-white/25" />
      </div>

      {/* Atmospheric Floating Bokeh / Light Embers in Cyan & Crisp White */}
      <div className="absolute inset-0 z-1 pointer-events-none overflow-hidden" aria-hidden="true">
        {[
          { left: '9%', top: '22%', size: '3px', delay: '0s', dur: '5.4s', color: '#FFFFFF' },
          { left: '17%', top: '68%', size: '2px', delay: '1.2s', dur: '6.6s', color: '#01A8B5' },
          { left: '26%', top: '38%', size: '3px', delay: '0.5s', dur: '7.2s', color: '#5FD5DF' },
          { left: '36%', top: '80%', size: '2px', delay: '2.5s', dur: '5.9s', color: '#FFFFFF' },
          { left: '47%', top: '16%', size: '3px', delay: '1.9s', dur: '6.4s', color: '#01A8B5' },
          { left: '56%', top: '74%', size: '2px', delay: '0.4s', dur: '5.6s', color: '#5FD5DF' },
          { left: '65%', top: '30%', size: '4px', delay: '2.2s', dur: '7.6s', color: '#FFFFFF' },
          { left: '74%', top: '64%', size: '3px', delay: '1.4s', dur: '6.9s', color: '#01A8B5' },
          { left: '82%', top: '20%', size: '3px', delay: '0.8s', dur: '6.0s', color: '#5FD5DF' },
          { left: '89%', top: '76%', size: '2px', delay: '2.8s', dur: '6.4s', color: '#FFFFFF' },
          { left: '94%', top: '44%', size: '3px', delay: '1.3s', dur: '7.1s', color: '#01A8B5' },
        ].map((dust, idx) => (
          <span
            key={idx}
            className="absolute rounded-full pointer-events-none"
            style={{
              left: dust.left,
              top: dust.top,
              width: dust.size,
              height: dust.size,
              backgroundColor: dust.color,
              boxShadow: `0 0 12px ${dust.color}`,
              animation: `heroDust ${dust.dur} ease-in-out infinite alternate ${dust.delay}`,
            }}
          />
        ))}
      </div>

      {/* Hero Content Container */}
      <div className="relative z-2 max-w-7xl mx-auto px-5 sm:px-8 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-10">
        <div className="max-w-4xl">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-md mb-6">
            <span className="w-2 h-2 rounded-full bg-[#01A8B5] shadow-[0_0_10px_#01A8B5] animate-pulse" />
            <span className="text-[10px] sm:text-[11px] tracking-[0.22em] text-[#5FD5DF] font-mono uppercase font-semibold">
              {t.hero.eyebrow}
            </span>
          </div>

          {/* Kinetic Title */}
          <h1 className="kinetic font-serif font-normal text-white">
            <span><i>{t.hero.title_line1}</i></span><br />
            <span><i>{t.hero.title_line2}</i></span><br />
            <span className="text-[#01A8B5]"><i>{t.hero.title_line3}</i></span>
          </h1>

          {/* Subtitle */}
          <p className="max-w-[560px] text-sm sm:text-base text-white/70 mt-6 leading-[1.7] opacity-0 [animation:fadeIn_1s_ease_forwards] [animation-delay:0.9s] font-sans">
            {t.hero.subtitle}
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 mt-8 opacity-0 [animation:fadeIn_1s_ease_forwards] [animation-delay:1.1s]">
            <a
              href="#work"
              onClick={handleScrollToPortfolio}
              className="btn-shine inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#01A8B5] hover:bg-[#1CC0CD] text-[#06090B] font-sans text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] shadow-[0_12px_32px_-6px_rgba(1,168,181,0.55)] transition-all duration-300 cursor-pointer active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{t.hero.cta_reel}</span>
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/15 hover:border-[#01A8B5]/60 backdrop-blur-md font-sans text-xs sm:text-[13px] font-semibold uppercase tracking-[0.1em] transition-all duration-300 cursor-pointer active:scale-95"
            >
              <span>{t.hero.cta_availability}</span>
              <ArrowUpRight className="w-4 h-4 text-[#01A8B5]" />
            </a>
          </div>
        </div>

        {/* Right Side Cinema Specs / Scroll Indicator */}
        <div className="hidden lg:flex flex-col items-end gap-5 pb-1 opacity-0 [animation:fadeIn_1s_ease_forwards] [animation-delay:1.3s]">
          <div className="text-right space-y-1 font-mono text-[11px] text-white/45 tracking-widest uppercase">
            <div className="text-[#01A8B5]" dir="ltr">4K 120P · RAW 61MP</div>
            <div>
              {language === 'fr'
                ? 'TUNISIE & INTERNATIONAL'
                : language === 'ar'
                ? 'تونس والعالم'
                : 'TUNISIA & DESTINATION'}
            </div>
          </div>
          <a
            href="#work"
            onClick={handleScrollToPortfolio}
            className="group flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.2em] text-white/55 hover:text-[#01A8B5] transition-colors cursor-pointer"
          >
            <span>{t.hero.scroll}</span>
            <span className="w-9 h-9 rounded-full border border-white/15 group-hover:border-[#01A8B5] flex items-center justify-center transition-colors">
              <ArrowDown className="w-4 h-4 animate-bounce" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
