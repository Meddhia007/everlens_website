'use client';

import React, { useState, useEffect } from 'react';
import {
  Camera,
  Film,
  Video,
  Gem,
  Crown,
  Sparkles,
  Check,
  Clapperboard,
  ArrowRight,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { initialServices } from '@/lib/initialData';
import { useLanguage } from '@/context/LanguageContext';

const ICON_MAP: Record<string, React.ElementType> = {
  Camera,
  Film,
  Video,
  Gem,
  Crown,
  Sparkles,
};

export interface PackItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  price?: string;
  description?: string;
  features?: string[];
  options?: string[];
  icon: string | React.ElementType;
  order?: number;
}

export type ServiceItem = PackItem;

export const packsData: PackItem[] = initialServices.map((item, idx) => ({
  id: `pack-${idx + 1}`,
  title: item.title,
  subtitle: item.subtitle,
  badge: item.badge,
  price: item.price,
  description: item.description,
  features: item.features,
  options: item.options,
  icon: item.icon,
  order: item.order,
}));

export const servicesData = packsData;

export const ServicesSection: React.FC = () => {
  const { language, t } = useLanguage();
  const [packs, setPacks] = useState<PackItem[]>(packsData);

  useEffect(() => {
    fetch('/api/public/services')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const items = data?.packs || data?.services;
        if (items && Array.isArray(items) && items.length > 0) {
          const validPacks = items.filter(
            (p: any) =>
              !String(p.title).toLowerCase().includes('wedding photography') &&
              !String(p.title).toLowerCase().includes('cinematic wedding films') &&
              !String(p.title).toLowerCase().includes('aerial cinematography')
          );
          if (validPacks.length > 0) {
            setPacks(validPacks);
          }
        }
      })
      .catch((err) => {
        console.warn('Using preset packs data:', err);
      });
  }, []);

  const handleSelectPack = (packTitle: string) => {
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });

      setTimeout(() => {
        const select = document.querySelector('select[name="packageInterest"]') as HTMLSelectElement | null;
        if (select) {
          for (let i = 0; i < select.options.length; i++) {
            if (
              select.options[i].text.toLowerCase().includes(packTitle.toLowerCase()) ||
              select.options[i].value.toLowerCase().includes(packTitle.toLowerCase())
            ) {
              select.selectedIndex = i;
              select.dispatchEvent(new Event('change', { bubbles: true }));
              break;
            }
          }
        }
      }, 500);
    }
  };

  return (
    <section
      id="packs"
      className="py-20 sm:py-28 lg:py-36 px-4 sm:px-8 lg:px-12 relative z-10 bg-[#0B1013] text-white border-t border-white/[0.07] overflow-hidden"
    >
      {/* Anchor for backward compatibility with #services */}
      <span id="services" className="-top-24 relative block" />

      {/* Subtle Ambient Cyan Spotlight */}
      <div
        aria-hidden="true"
        className="absolute top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-[#01A8B5]/10 blur-[150px] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto space-y-14 sm:space-y-18 relative z-10">
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto reveal-on-scroll">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/30 text-[#5FD5DF] text-[11px] font-mono tracking-[0.22em] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#01A8B5] shadow-[0_0_8px_#01A8B5] animate-pulse" />
            <span>{t.packs.tag}</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white font-medium tracking-tight">
            {t.packs.title}
          </h2>

          <p className="font-script text-2xl sm:text-3xl text-[#01A8B5] font-normal">
            {t.packs.subtitle}
          </p>

          <p className="text-xs sm:text-sm text-white/65 font-sans leading-relaxed max-w-xl mx-auto">
            {t.packs.desc}
          </p>
        </div>

        {/* 4-Packs Dark Glassmorphic Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch reveal-stagger">
          {packs.map((pack, idx) => {
            const presetPack = t.packs.preset_packs[idx];
            const usePresetLang = (language === 'en' || language === 'ar') && presetPack;
            const displayTitle = usePresetLang ? presetPack.title : pack.title;
            const displaySubtitle = usePresetLang ? presetPack.subtitle : pack.subtitle;
            const displayPrice =
              language === 'en' || language === 'ar'
                ? t.packs.price_on_request
                : pack.price || t.packs.price_on_request;
            const displayFeatures = usePresetLang ? presetPack.features : pack.features || [];
            const displayOptions = usePresetLang ? presetPack.options : pack.options || [];

            const IconComponent =
              typeof pack.icon === 'string'
                ? ICON_MAP[pack.icon] || Camera
                : pack.icon || Camera;

            const isBestOffer =
              pack.badge?.toLowerCase().includes('meilleure') ||
              pack.badge?.toLowerCase().includes('best') ||
              idx === 2;

            const isSignature =
              pack.badge?.toLowerCase().includes('signature') ||
              pack.badge?.toLowerCase().includes('premium') ||
              idx === 3;

            const displayBadge = isBestOffer
              ? t.packs.best_value_badge
              : isSignature
              ? t.packs.signature_badge
              : pack.badge;

            return (
              <div
                key={pack.id || `pack-${idx}`}
                className={`relative flex flex-col justify-between rounded-2xl p-6 sm:p-7 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 group select-none backdrop-blur-md ${
                  isBestOffer
                    ? 'bg-gradient-to-b from-[#132227] via-[#10181C] to-[#0D1316] border border-[#01A8B5]/80 shadow-[0_12px_45px_-8px_rgba(1,168,181,0.32)] hover:shadow-[0_18px_55px_-6px_rgba(1,168,181,0.48)]'
                    : isSignature
                    ? 'bg-gradient-to-b from-[#151D22] to-[#0E1316] border border-white/20 hover:border-[#01A8B5]/60 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
                    : 'bg-[#111619]/90 border border-white/[0.08] hover:border-[#01A8B5]/45 shadow-[0_8px_28px_rgba(0,0,0,0.35)]'
                }`}
              >
                {/* Floating Badge */}
                {displayBadge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20">
                    <span
                      className={`text-[10px] font-mono font-bold tracking-widest uppercase px-4 py-1 rounded-full shadow-lg whitespace-nowrap border ${
                        isBestOffer
                          ? 'bg-[#01A8B5] text-[#06090B] border-[#5FD5DF]/50 shadow-[0_6px_20px_rgba(1,168,181,0.5)]'
                          : 'bg-[#182227] text-[#5FD5DF] border-[#01A8B5]/40'
                      }`}
                    >
                      {displayBadge}
                    </span>
                  </div>
                )}

                <div>
                  {/* Icon Emblem */}
                  <div className="pt-2 flex justify-center">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${
                        isBestOffer
                          ? 'bg-[#01A8B5]/15 text-[#01A8B5] border border-[#01A8B5]/40 shadow-[0_0_24px_rgba(1,168,181,0.2)]'
                          : isSignature
                          ? 'bg-white/[0.06] text-white border border-white/15 group-hover:border-[#01A8B5]/40 group-hover:text-[#01A8B5]'
                          : 'bg-white/[0.04] text-[#01A8B5] border border-white/10 group-hover:bg-[#01A8B5]/15'
                      }`}
                    >
                      <IconComponent className="w-6 h-6" />
                    </div>
                  </div>

                  {/* Pack Title & Subtitle */}
                  <div className="text-center mt-5 space-y-1.5">
                    <h3 className="font-serif text-lg sm:text-xl text-white font-semibold tracking-tight uppercase">
                      {displayTitle}
                    </h3>
                    {displaySubtitle && (
                      <p className="text-xs font-sans text-[#5FD5DF] font-medium tracking-wide">
                        {displaySubtitle}
                      </p>
                    )}
                  </div>

                  {/* Price Tag */}
                  <div className="mt-4 pt-3 border-t border-white/[0.08] text-center">
                    <span className="text-[11px] font-mono tracking-widest uppercase text-white/50 font-medium">
                      {displayPrice}
                    </span>
                  </div>

                  {/* Included Features List */}
                  <div className="mt-6 space-y-2.5 text-left">
                    <span className="text-[10px] uppercase font-mono tracking-widest text-white/40 font-semibold block">
                      {t.packs.included_label}
                    </span>
                    <ul className="space-y-2">
                      {displayFeatures.map((feat, fIdx) => {
                        const isVideo =
                          feat.toLowerCase().includes('vidéo') ||
                          feat.toLowerCase().includes('video') ||
                          feat.toLowerCase().includes('film') ||
                          feat.toLowerCase().includes('reel') ||
                          feat.toLowerCase().includes('aftermovie');

                        return (
                          <li
                            key={fIdx}
                            className="flex items-start gap-2.5 text-xs text-white/80 font-sans leading-relaxed"
                          >
                            <span className="mt-0.5 w-4 h-4 rounded-full bg-[#01A8B5]/15 border border-[#01A8B5]/35 text-[#01A8B5] flex items-center justify-center shrink-0">
                              <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                            </span>
                            <span className="flex-1">
                              {feat}
                              {isVideo && (
                                <Clapperboard className="w-3 h-3 text-[#01A8B5] inline-block ml-1.5 -mt-0.5" />
                              )}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Options List */}
                  {displayOptions.length > 0 ? (
                    <div className="mt-5 pt-4 border-t border-dashed border-white/10 space-y-2 text-left">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-[#5FD5DF]/80 font-bold block">
                        {t.packs.options_label}
                      </span>
                      <ul className="space-y-1.5">
                        {displayOptions.map((opt, oIdx) => (
                          <li
                            key={oIdx}
                            className="flex items-center gap-2 text-[11px] text-white/60 font-sans"
                          >
                            <span className="text-[#01A8B5] font-bold text-xs">+</span>
                            <span>{opt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : isSignature ? (
                    <div className="mt-5 pt-4 border-t border-dashed border-white/10 text-center py-1">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-[#01A8B5] font-semibold block">
                        {language === 'fr'
                          ? '★ Formule intégrale tout inclus'
                          : language === 'ar'
                          ? '★ باقة شاملة ومتكاملة'
                          : '★ Comprehensive all-inclusive collection'}
                      </span>
                    </div>
                  ) : null}
                </div>

                {/* Bottom Action Button */}
                <div className="mt-7 pt-4 border-t border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => handleSelectPack(displayTitle)}
                    className={`btn-shine w-full py-2.5 px-4 rounded-full text-xs font-sans font-bold tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${
                      isBestOffer
                        ? 'bg-[#01A8B5] text-[#06090B] hover:bg-[#1CC0CD] shadow-[0_8px_24px_-4px_rgba(1,168,181,0.55)]'
                        : 'bg-white/[0.04] border border-white/15 text-white hover:bg-[#01A8B5] hover:border-[#01A8B5] hover:text-[#06090B]'
                    }`}
                  >
                    <span>
                      {language === 'fr'
                        ? 'Choisir ce pack'
                        : language === 'ar'
                        ? 'اختر هذه الباقة'
                        : 'Select this collection'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Cinema Reservation Banner */}
        <div className="reveal-on-scroll relative overflow-hidden rounded-2xl p-7 sm:p-10 bg-gradient-to-r from-[#0E181D] via-[#11242A] to-[#0E181D] border border-[#01A8B5]/35 text-center space-y-5 shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#01A8B5] to-transparent"
          />
          <div className="space-y-1.5">
            <h4 className="font-serif text-xl sm:text-3xl text-white font-medium tracking-tight">
              {language === 'fr'
                ? 'Réservez Votre Date 2026 Dès Maintenant'
                : language === 'ar'
                ? 'احجزوا تاريخ حفلكم لسنة 2026 الآن'
                : 'Reserve Your 2026 Celebration Date'}
            </h4>
            <p className="font-script text-xl sm:text-2xl text-[#01A8B5]">
              {language === 'fr'
                ? 'Tarifs sur demande · Calendrier exclusif & places limitées'
                : language === 'ar'
                ? 'الأسعار عند الطلب · مواعيد حصرية وأماكن محدودة'
                : 'Pricing upon request · Limited calendar & exclusive dates'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <a
              href="tel:+21626555785"
              dir="ltr"
              className="btn-shine inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.06] border border-white/15 text-white text-xs font-mono hover:border-[#01A8B5]/60 hover:bg-white/[0.1] transition-all active:scale-95"
            >
              <Phone className="w-3.5 h-3.5 text-[#01A8B5]" />
              <span>+216 26 555 785</span>
            </a>
            <a
              href="https://wa.me/21626555785"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shine inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366]/15 border border-[#25D366]/35 text-[#D2F9E1] text-xs font-sans font-medium hover:bg-[#25D366]/25 transition-all active:scale-95"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>
                {language === 'fr'
                  ? 'WhatsApp Direct'
                  : language === 'ar'
                  ? 'واتساب مباشر'
                  : 'Direct WhatsApp'}
              </span>
            </a>
            <a
              href="#contact"
              className="btn-shine inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#01A8B5] hover:bg-[#1CC0CD] text-[#06090B] font-bold text-xs font-sans uppercase tracking-wider transition-all shadow-[0_8px_24px_-4px_rgba(1,168,181,0.6)] active:scale-95"
            >
              <span>
                {language === 'fr'
                  ? 'Demander un devis'
                  : language === 'ar'
                  ? 'اطلب عرض سعر'
                  : 'Request a Quote'}
              </span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
