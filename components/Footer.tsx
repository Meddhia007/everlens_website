'use client';

import React from 'react';
import Link from 'next/link';
import { Instagram, Facebook, Mail, Phone, Lock } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export const Footer: React.FC = () => {
  const { t, language } = useLanguage();

  return (
    <footer className="bg-[#06090B] border-t border-white/[0.08] py-14 px-5 sm:px-10 lg:px-14">
      <div className="max-w-7xl mx-auto w-full flex flex-col gap-10">
        {/* Top Row: Logo + Quick Links + Socials */}
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8">
          <div className="flex flex-col items-center md:items-start gap-3">
            <Link href="/" className="inline-flex items-center select-none leading-none group">
              <img
                src="/dna-logo.png"
                alt="DNA Weddings"
                className="h-14 sm:h-16 md:h-[72px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
            <p className="text-xs text-white/45 font-sans max-w-xs text-center md:text-start leading-relaxed">
              {language === 'fr'
                ? 'Photographie éditoriale de mariage & cinéma 4K réalisés en Tunisie et à l’international.'
                : language === 'ar'
                ? 'تصوير فوتوغرافي فني وأفلام أعراس سينمائية 4K في تونس والعالم.'
                : 'Editorial wedding photography & 4K cinema crafted in Tunisia and destinations worldwide.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-sans uppercase tracking-[0.14em] text-white/60">
            <Link href="#work" className="hover:text-[#01A8B5] transition-colors">
              {t.nav.work}
            </Link>
            <Link href="#packs" className="hover:text-[#01A8B5] transition-colors">
              {t.nav.packs}
            </Link>
            <Link href="#equipment" className="hover:text-[#01A8B5] transition-colors">
              {t.nav.equipment}
            </Link>
            <Link href="#about" className="hover:text-[#01A8B5] transition-colors">
              {t.nav.about}
            </Link>
            <Link
              href="/portal"
              className="inline-flex items-center gap-1.5 text-[#01A8B5] hover:text-[#1CC0CD] transition-colors font-semibold"
            >
              <Lock className="w-3 h-3" />
              <span>{t.nav.portal}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="https://www.instagram.com/everlens_weddings/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-white/65 hover:text-[#01A8B5] hover:border-[#01A8B5]/50 hover:bg-[#01A8B5]/10 transition-all"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href="https://www.facebook.com/everlens.weddings.tn"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-white/65 hover:text-[#01A8B5] hover:border-[#01A8B5]/50 hover:bg-[#01A8B5]/10 transition-all"
            >
              <Facebook className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Bottom Hairline Bar */}
        <div className="pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/45 font-sans">
          <div>
            © {new Date().getFullYear()} <span className="text-white/80 font-semibold">DNA Weddings</span>. {t.footer.rights}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-[11px]" dir="ltr">
            <a
              href="mailto:everlensweddings@gmail.com"
              className="inline-flex items-center gap-1.5 hover:text-[#01A8B5] transition-colors break-all"
            >
              <Mail className="w-3.5 h-3.5 text-[#01A8B5]" />
              <span>everlensweddings@gmail.com</span>
            </a>
            <span className="hidden sm:inline opacity-30">•</span>
            <a
              href="tel:+21626555785"
              className="inline-flex items-center gap-1.5 hover:text-[#01A8B5] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#01A8B5]" />
              <span>+216 26 555 785</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
