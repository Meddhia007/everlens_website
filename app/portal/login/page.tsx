'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/Button';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/context/LanguageContext';
import { appTranslations } from '@/lib/app-translations';
import { Lock } from 'lucide-react';

function ClientLoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/portal';
  const { language } = useLanguage();
  const tp = appTranslations[language].portal;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please provide your client email and gallery password.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/client/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please verify your credentials.');
        setIsLoading(false);
        return;
      }

      if (typeof window !== 'undefined') {
        sessionStorage.setItem('everlens_client_active', '1');
      }

      window.location.href = callbackUrl;
    } catch {
      setError('A network error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[430px] relative z-10">
      {/* Top Language Switcher */}
      <div className="flex justify-center mb-4">
        <LanguageSwitcher size="sm" />
      </div>

      {/* Card Container */}
      <div className="bg-[#111619]/90 border border-white/[0.09] p-8 sm:p-10 rounded-2xl shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#01A8B5] to-transparent"
        />

        {/* Logo & Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <Logo size="md" theme="on-dark" />
          <div className="inline-flex items-center gap-2 mt-6 px-3 py-1 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/25">
            <Lock className="w-3 h-3 text-[#01A8B5]" />
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#5FD5DF] font-semibold">
              {tp.privateSanctuary}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-white font-medium mt-3 tracking-tight">
            {tp.clientGallery}
          </h1>
          <p className="font-sans text-xs text-white/60 mt-2 leading-relaxed">
            {tp.loginSubtitle}
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-3.5 bg-red-950/40 border-s-2 border-red-500 text-red-200 font-sans text-xs text-start rounded-e-md">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-5 text-start">
          <input type="text" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <input type="password" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

          <div className="space-y-2">
            <label
              htmlFor="client-email"
              className="block font-sans text-xs font-medium text-white/70"
            >
              {tp.clientEmail}
            </label>
            <input
              id="client-email"
              name="client_portal_email"
              type="email"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={tp.emailPlaceholder}
              className="w-full bg-[#090C0E] text-white placeholder:text-white/30 border border-white/10 focus:border-[#01A8B5] focus:ring-1 focus:ring-[#01A8B5] focus:outline-none py-3 px-3.5 text-xs rounded-xl transition-all"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="gallery-password"
              className="block font-sans text-xs font-medium text-white/70"
            >
              {tp.galleryPassword}
            </label>
            <input
              id="gallery-password"
              name="client_portal_password"
              type="password"
              autoComplete="new-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={tp.passwordPlaceholder}
              className="w-full bg-[#090C0E] text-white placeholder:text-white/30 border border-white/10 focus:border-[#01A8B5] focus:ring-1 focus:ring-[#01A8B5] focus:outline-none py-3 px-3.5 text-xs rounded-xl transition-all"
            />
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isLoading}
              className="w-full justify-center rounded-full"
            >
              {isLoading ? tp.signingIn : tp.signIn}
            </Button>
          </div>
        </form>
      </div>

      {/* Footer Navigation */}
      <div className="mt-6 text-center">
        <Link
          href="/"
          className="font-sans text-xs text-white/50 hover:text-[#01A8B5] transition-colors"
        >
          ← {tp.backToWebsite}
        </Link>
      </div>
    </div>
  );
}

export default function ClientLoginPage() {
  return (
    <main className="min-h-screen bg-[#090C0E] text-white flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-[#01A8B5]/12 blur-[140px] pointer-events-none"
      />
      <Suspense fallback={<div className="w-full max-w-[430px] h-96 rounded-2xl bg-[#111619] animate-pulse" />}>
        <ClientLoginForm />
      </Suspense>
    </main>
  );
}
