'use client';

import React, { useState, useEffect } from 'react';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/Button';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/context/LanguageContext';
import { appTranslations } from '@/lib/app-translations';
import { Lock, ShieldAlert, Clock } from 'lucide-react';

interface GuestPinEntryProps {
  token: string;
  coupleNames: string;
  initialLockedOut?: boolean;
  initialRemainingMinutes?: number;
}

export const GuestPinEntry: React.FC<GuestPinEntryProps> = ({
  token,
  coupleNames,
  initialLockedOut = false,
  initialRemainingMinutes = 0,
}) => {
  const { language } = useLanguage();
  const tg = appTranslations[language].guest;

  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLockedOut, setIsLockedOut] = useState(initialLockedOut);
  const [remainingMinutes, setRemainingMinutes] = useState(initialRemainingMinutes);

  // Check rate limit status on mount if not already locked out
  useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch(`/api/guest/${token}/verify`);
        const data = await res.json();
        if (data.lockedOut) {
          setIsLockedOut(true);
          setRemainingMinutes(data.remainingMinutes || 15);
        }
      } catch {
        // Quiet fallback
      }
    }
    checkStatus();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLockedOut) return;

    setError(null);

    const cleanPin = pin.trim();
    if (!cleanPin) {
      setError(tg.pinRequiredError);
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch(`/api/guest/${token}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: cleanPin }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429 || data.lockedOut) {
          setIsLockedOut(true);
          setRemainingMinutes(data.remainingMinutes || 15);
          setError(
            data.error ||
              'Too many failed attempts. Gallery access is locked for 15 minutes.'
          );
        } else {
          setError(data.error || 'Incorrect PIN. Please check with the couple and try again.');
        }
        setIsLoading(false);
        return;
      }

      // Success: Reload page so server component verifies the guest cookie
      window.location.reload();
    } catch {
      setError('A network error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[420px] text-center relative z-10">
      {/* Top Language Switcher */}
      <div className="flex justify-center mb-4">
        <LanguageSwitcher size="sm" />
      </div>

      {/* Centered Glass Card on Obsidian Canvas */}
      <div className="bg-[#111619]/90 border border-white/[0.09] p-8 sm:p-10 rounded-2xl shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#01A8B5] to-transparent"
        />

        {/* Logo Lockup */}
        <div className="flex flex-col items-center mb-8">
          <Logo size="md" theme="on-dark" />
          <h1 className="font-serif text-2xl sm:text-3xl text-white font-medium mt-6 tracking-tight">
            {coupleNames}
          </h1>
          <p className="font-sans text-xs text-white/60 mt-2 leading-relaxed">
            {tg.pinSubtitle}
          </p>
        </div>

        {/* Error / Lockout Feedback */}
        {error && (
          <div className="mb-6 p-3.5 bg-red-950/40 border-s-2 border-red-500 text-red-200 font-sans text-xs text-start flex items-start gap-2.5 rounded-e-md">
            {isLockedOut ? (
              <Clock className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="leading-relaxed">{error}</p>
              {isLockedOut && (
                <p className="text-[11px] text-white/50 mt-1 font-mono">
                  {tg.rateLimitNote}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6 text-start">
          <div className="space-y-2">
            <label
              htmlFor="guest-pin"
              className="block font-mono text-[11px] uppercase tracking-widest text-white/60 font-medium"
            >
              {tg.guestPin}
            </label>
            <div className="relative">
              <input
                id="guest-pin"
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={8}
                autoFocus
                disabled={isLoading || isLockedOut}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                className="w-full bg-[#090C0E] text-white text-center tracking-[0.5em] text-xl font-mono border border-white/15 focus:border-[#01A8B5] focus:ring-1 focus:ring-[#01A8B5] focus:outline-none py-3 px-3 transition-all rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <Lock className="w-3.5 h-3.5 text-[#01A8B5]/60 absolute end-3.5 top-4 pointer-events-none" />
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isLoading || isLockedOut}
              className="w-full justify-center rounded-full"
            >
              {isLoading
                ? tg.unlocking
                : isLockedOut
                ? `${tg.locked} (${remainingMinutes}m)`
                : tg.enterGallery}
            </Button>
          </div>
        </form>
      </div>

      <div className="mt-6 text-xs text-white/35 font-mono tracking-widest uppercase">
        {tg.footerTagline}
      </div>
    </div>
  );
};

export default GuestPinEntry;
