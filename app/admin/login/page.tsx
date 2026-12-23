'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/context/LanguageContext';
import { appTranslations } from '@/lib/app-translations';

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/admin';
  const { language } = useLanguage();
  const ta = appTranslations[language].admin;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please check your credentials.');
        setIsLoading(false);
        return;
      }

      // Mark session as active in this browser tab
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('everlens_admin_active', '1');
      }

      // Hard navigation to ensure middleware and server components re-evaluate cookies cleanly
      window.location.href = callbackUrl;
    } catch {
      setError('A network error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[420px] relative z-10">
      {/* Top Language Switcher */}
      <div className="flex justify-center mb-4">
        <LanguageSwitcher size="sm" />
      </div>

      {/* Card Container */}
      <div className="bg-[#111619] border border-white/10 p-8 sm:p-10 rounded-xs shadow-2xl backdrop-blur-xl">
        {/* Logo & Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <Logo size="md" theme="on-dark" />
          <div className="inline-flex items-center gap-2 mt-6 px-2.5 py-1 rounded-full bg-teal/10 border border-teal/20">
            <span className="w-1.5 h-1.5 rounded-full bg-teal shadow-[0_0_6px_rgba(1, 168, 181,0.8)]" />
            <span className="text-[11px] font-mono uppercase tracking-wider text-teal font-medium">
              {ta.studioPortal}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-[#F4F7F8] font-normal mt-3 tracking-tight">
            {ta.studioAdmin}
          </h1>
          <p className="text-xs text-[#94A3AD] font-sans mt-2">
            {ta.loginSubtitle}
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-3.5 bg-red-950/40 border-s-2 border-red-500 text-red-300 text-xs font-sans text-start rounded-e-xs">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-5 text-start">
          {/* Hidden inputs to prevent aggressive browser autofill popups */}
          <input type="text" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <input type="password" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

          <div className="space-y-1.5">
            <label
              htmlFor="admin-email"
              className="block text-xs font-sans font-medium text-[#94A3AD]"
            >
              {ta.studioEmail}
            </label>
            <input
              id="admin-email"
              name="studio_login_email"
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
              placeholder={ta.emailPlaceholder}
              className="w-full bg-[#182024] text-white placeholder:text-white/30 border border-white/10 focus:border-teal focus:ring-1 focus:ring-teal focus:outline-none py-2.5 px-3 text-xs rounded-xs transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="admin-password"
                className="block text-xs font-sans font-medium text-[#94A3AD]"
              >
                {ta.password}
              </label>
            </div>
            <input
              id="admin-password"
              name="studio_login_password"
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
              placeholder={ta.passwordPlaceholder}
              className="w-full bg-[#182024] text-white placeholder:text-white/30 border border-white/10 focus:border-teal focus:ring-1 focus:ring-teal focus:outline-none py-2.5 px-3 text-xs rounded-xs transition-all"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xs bg-teal hover:bg-[#018F9A] text-[#090C0E] font-sans text-xs font-semibold tracking-wide transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? ta.signingIn : ta.signIn}
            </button>
          </div>
        </form>
      </div>

      {/* Footer Navigation */}
      <div className="mt-6 text-center">
        <Link
          href="/"
          className="text-xs text-[#94A3AD] hover:text-white transition-colors underline underline-offset-4"
        >
          ← {ta.backToWebsite}
        </Link>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <main className="min-h-screen bg-[#090C0E] text-[#F4F7F8] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-teal/10 rounded-full blur-[140px] pointer-events-none" />
      <Suspense fallback={<div className="w-full max-w-[420px] h-96 bg-[#111619] rounded-xs animate-pulse" />}>
        <AdminLoginForm />
      </Suspense>
    </main>
  );
}
