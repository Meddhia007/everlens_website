'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, ArrowUpRight, Lock } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: t.nav.work, href: '#work' },
    { label: t.nav.packs, href: '#packs' },
    { label: t.nav.equipment, href: '#equipment' },
    { label: t.nav.about, href: '#about' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#090C0E]/88 backdrop-blur-xl border-b border-white/[0.08] py-2 sm:py-2.5 shadow-[0_10px_40px_rgba(0,0,0,0.55)]'
            : 'bg-gradient-to-b from-[#090C0E]/90 via-[#090C0E]/55 to-transparent py-3 sm:py-4 border-b border-transparent'
        }`}
      >
        {/* Subtle signature cyan top hairline */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#01A8B5]/70 to-transparent pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex justify-between items-center">
          {/* Brand Logo Lockup */}
          <Link href="/" className="select-none leading-none group flex items-center">
            <img
              src="/dna-logo.png"
              alt="DNA Weddings"
              className="h-12 sm:h-14 md:h-16 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          {/* Desktop Nav Links & Action Buttons */}
          <div className="hidden md:flex items-center gap-7 lg:gap-9">
            <nav className="flex items-center gap-7 lg:gap-8 text-[12px] font-semibold uppercase tracking-[0.14em] text-white/70 font-sans">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative py-1.5 transition-colors hover:text-white group"
                >
                  <span>{link.label}</span>
                  <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-[#01A8B5] shadow-[0_0_8px_rgba(1,168,181,0.8)] transition-all duration-300 ease-out group-hover:w-full" />
                </Link>
              ))}
            </nav>

            {/* Action Buttons: Client Portal (Glass) & Contact (Electric Cyan) */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-white/10">
              <Link
                href="/portal"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.09] text-white/90 hover:text-white border border-white/15 hover:border-[#01A8B5]/50 px-4 py-2 text-[12px] tracking-[0.04em] font-sans font-medium transition-all duration-300 cursor-pointer"
              >
                <Lock className="w-3 h-3 text-[#01A8B5]" />
                <span>{t.nav.portal}</span>
              </Link>
              <Link
                href="#contact"
                className="btn-shine inline-flex items-center gap-1.5 rounded-full bg-[#01A8B5] hover:bg-[#1CC0CD] text-[#06090B] px-5 py-2 text-[12px] tracking-[0.06em] uppercase font-sans font-bold transition-all duration-300 shadow-[0_6px_22px_-4px_rgba(1,168,181,0.6)] hover:shadow-[0_10px_28px_-4px_rgba(1,168,181,0.8)] cursor-pointer"
              >
                <span>{t.nav.contact}</span>
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </Link>
            </div>
          </div>

          {/* Mobile Header Right: Hamburger */}
          <div className="md:hidden flex items-center gap-2">
            <Link
              href="/portal"
              className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] border border-white/15 text-white/90 px-3 py-1.5 text-[11px] font-sans font-medium"
            >
              <Lock className="w-3 h-3 text-[#01A8B5]" />
              <span>{t.nav.portal}</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-white hover:text-[#01A8B5] hover:border-[#01A8B5]/40 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-between bg-[#090C0E]/98 backdrop-blur-2xl text-white animate-in fade-in duration-200">
          <div className="px-5 py-3.5 pt-[max(1rem,env(safe-area-inset-top))] flex items-center justify-between border-b border-white/10">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="leading-none group flex items-center">
              <img
                src="/dna-logo.png"
                alt="DNA Weddings"
                className="h-12 w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white hover:text-[#01A8B5] transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 px-7 py-10 flex flex-col justify-center space-y-5 text-left">
            {navLinks.map((link, idx) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="font-serif text-3xl text-white hover:text-[#01A8B5] transition-colors pb-3 border-b border-white/[0.08] flex justify-between items-center group"
              >
                <div className="flex items-baseline gap-4">
                  <span className="text-xs font-mono text-[#01A8B5]/70">0{idx + 1}</span>
                  <span>{link.label}</span>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#01A8B5] opacity-70 group-hover:opacity-100" />
              </Link>
            ))}

            <div className="pt-6 space-y-3">
              <Link
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#01A8B5] text-[#06090B] font-bold px-6 py-3.5 text-xs font-sans uppercase tracking-widest shadow-[0_8px_24px_rgba(1,168,181,0.4)]"
              >
                <span>{t.nav.contact}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <Link
                href="/portal"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 border border-white/15 bg-white/[0.04] text-white/90 hover:border-[#01A8B5] hover:text-[#01A8B5] px-6 py-3.5 text-xs font-sans uppercase tracking-widest transition-colors rounded-full"
              >
                <Lock className="w-3.5 h-3.5 text-[#01A8B5]" />
                <span>{t.nav.portal}</span>
              </Link>
            </div>
          </nav>

          <div className="p-6 border-t border-white/10 text-center text-xs text-white/40 font-mono tracking-wider pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            {t.nav.tagline}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
