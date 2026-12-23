'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Image as ImageIcon,
  PlayCircle,
  BookOpen,
  Download,
  LogOut,
  ExternalLink,
  FileText,
  KeyRound,
} from 'lucide-react';
import { clsx } from 'clsx';
import { PortalProvider, usePortalContext, PortalSection } from '@/components/portal/PortalContext';
import { ChangePasswordModal } from '@/components/portal/ChangePasswordModal';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/context/LanguageContext';
import { appTranslations } from '@/lib/app-translations';
import { formatEditorialDate } from '@/lib/date';

function PortalLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { language } = useLanguage();
  const tp = appTranslations[language].portal;
  const [clientInfo, setClientInfo] = useState<{
    coupleNames?: string;
    weddingDate?: string;
    clientEmail?: string;
  } | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const { activeSection, navigateToSection, albumCount } = usePortalContext();

  useEffect(() => {
    if (pathname !== '/portal/login') {
      if (typeof window !== 'undefined') {
        const sp = new URLSearchParams(window.location.search);
        if (sp.get('admin_access') === '1') {
          sessionStorage.setItem('everlens_client_active', '1');
          sp.delete('admin_access');
          const cleanUrl = `${window.location.pathname}${sp.toString() ? `?${sp.toString()}` : ''}`;
          window.history.replaceState({}, '', cleanUrl);
        }
      }

      const active = typeof window !== 'undefined' ? sessionStorage.getItem('everlens_client_active') : '1';
      if (!active) {
        // Tab was closed and reopened: expire cookie and redirect to login
        fetch('/api/auth/client/logout', { method: 'POST' }).finally(() => {
          window.location.href = '/portal/login';
        });
        return;
      }

      fetch('/api/auth/session')
        .then((res) => res.json())
        .then((data) => {
          if (data?.client) {
            setClientInfo(data.client);
          }
        })
        .catch(() => {});
    }
  }, [pathname]);

  // On login page, render clean full-width layout without sidebar/bottom nav
  if (pathname === '/portal/login') {
    return <>{children}</>;
  }

  const handleLogout = async (redirectTarget: string = '/portal/login') => {
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('everlens_client_active');
      }
      await fetch('/api/auth/client/logout', { method: 'POST' });
      window.location.href = redirectTarget;
    } catch {
      window.location.href = redirectTarget;
    }
  };

  const navItems: {
    id: PortalSection;
    label: string;
    mobileLabel?: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'home', label: tp.navHome, icon: <Home className="w-4 h-4" /> },
    { id: 'photos', label: tp.navPhotos, icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'videos', label: tp.navVideos, icon: <PlayCircle className="w-4 h-4" /> },
    {
      id: 'album',
      label: tp.navAlbum,
      icon: <BookOpen className="w-4 h-4" />,
      badge: albumCount > 0 ? albumCount : undefined,
    },
    { id: 'contract', label: tp.navContract, mobileLabel: tp.navContractMobile, icon: <FileText className="w-4 h-4" /> },
    { id: 'downloads', label: tp.navDownloads, icon: <Download className="w-4 h-4" /> },
  ];

  const handleNavClick = (sectionId: PortalSection, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    navigateToSection(sectionId);
  };

  const coupleNamesDisplay = clientInfo?.coupleNames || 'Sarah & Youssef';
  const weddingDateDisplay = clientInfo?.weddingDate
    ? formatEditorialDate(clientInfo.weddingDate)
    : '12 May 2024';

  return (
    <div className="min-h-screen bg-[#090C0E] text-[#F4F7F8] font-sans antialiased">
      {/* ================= DESKTOP SIDEBAR ================= */}
      <aside className="hidden md:flex flex-col justify-between w-64 bg-[#111619] border-e border-[#F4F7F8]/10 fixed inset-y-0 start-0 select-none z-30 overflow-y-auto">
        <div>
          {/* Studio Brand */}
          <div className="p-7 pb-6 border-b border-[#F4F7F8]/10">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="text-start group cursor-pointer focus:outline-none inline-flex items-center"
            >
              <img
                src="/dna-logo.png"
                alt="DNA Weddings"
                className="h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </button>

            {/* Couple Names & Date */}
            <div className="mt-5 space-y-0.5">
              <h2 className="font-serif text-[15px] font-medium text-[#F4F7F8] tracking-tight">
                {coupleNamesDisplay}
              </h2>
              <p className="text-[12px] font-sans text-[#F4F7F8]/50 tracking-wide">
                {weddingDateDisplay}
              </p>
            </div>
          </div>

          {/* Core Navigation */}
          <nav className="p-4 space-y-1" aria-label="Client Portal Navigation">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={clsx(
                    'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xs text-[13px] font-medium tracking-wide transition-all duration-200 cursor-pointer text-start',
                    isActive
                      ? 'bg-[#01A8B5] text-[#090C0E] font-semibold shadow-xs'
                      : 'text-[#F4F7F8]/70 hover:text-[#F4F7F8] hover:bg-[#182024]'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className={isActive ? 'text-[#090C0E]' : 'text-[#01A8B5]'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span
                      className={clsx(
                        'text-[10px] font-mono px-2 py-0.5 rounded-full',
                        isActive
                          ? 'bg-[#090C0E]/20 text-[#090C0E]'
                          : 'bg-[#01A8B5]/20 text-[#01A8B5]'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Language Switcher & Exit Links */}
        <div className="p-5 border-t border-[#F4F7F8]/10 space-y-2 shrink-0 bg-[#111619]">
          <div className="pb-1.5">
            <LanguageSwitcher size="sm" fullWidth />
          </div>

          <button
            type="button"
            onClick={() => setShowPasswordModal(true)}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-[12px] text-[#F4F7F8]/70 hover:text-[#F4F7F8] hover:bg-[#182024] transition-colors rounded-xs cursor-pointer text-start"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#01A8B5] shrink-0" />
            <span>{tp.changePassword}</span>
          </button>
          <button
            type="button"
            onClick={() => handleLogout('/')}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-[12px] text-[#F4F7F8]/60 hover:text-[#01A8B5] transition-colors rounded-xs cursor-pointer text-start"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>{tp.returnToWebsite}</span>
          </button>
          <button
            type="button"
            onClick={() => handleLogout('/portal/login')}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-[12px] text-[#F4F7F8]/60 hover:text-[#F4F7F8] hover:bg-[#182024] transition-colors rounded-xs cursor-pointer text-start"
          >
            <LogOut className="w-3.5 h-3.5 text-[#01A8B5] shrink-0" />
            <span>{tp.signOut}</span>
          </button>
        </div>
      </aside>

      {/* ================= MAIN CONTENT AREA ================= */}
      <div
        id="portal-main-container"
        className="min-h-screen flex flex-col min-w-0 md:ps-64 bg-[#090C0E]"
      >
        {/* Mobile Minimal Top Bar */}
        <header className="md:hidden flex items-center justify-between gap-2 px-4 py-3 bg-[#111619]/90 backdrop-blur-md border-b border-[#F4F7F8]/10 sticky top-0 z-30">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="text-start cursor-pointer flex items-center gap-2.5 min-w-0"
          >
            <img
              src="/dna-logo.png"
              alt="DNA Weddings"
              className="h-9 w-auto object-contain shrink-0"
            />
            <span className="text-[11px] text-[#F4F7F8]/60 block font-sans border-s border-[#F4F7F8]/15 ps-2.5 truncate">
              {coupleNamesDisplay}
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher size="sm" />
            <button
              type="button"
              onClick={() => setShowPasswordModal(true)}
              className="p-1.5 text-[#F4F7F8]/70 hover:text-[#01A8B5] transition-colors cursor-pointer"
              title={tp.changePassword}
              aria-label={tp.changePassword}
            >
              <KeyRound className="w-4 h-4 text-[#01A8B5]" />
            </button>
            <button
              type="button"
              onClick={() => handleLogout('/portal/login')}
              className="p-1.5 text-[#01A8B5] hover:text-[#F4F7F8] transition-colors cursor-pointer"
              title={tp.signOut}
              aria-label={tp.signOut}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Content Container (padded, bottom spacing for mobile nav) */}
        <main className="flex-1 w-full max-w-7xl mx-auto p-5 sm:p-8 lg:p-10 pb-28 md:pb-12">
          {children}
        </main>
      </div>

      {/* ================= MOBILE BOTTOM NAVIGATION ================= */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#111619]/95 backdrop-blur-lg border-t border-[#F4F7F8]/10 flex items-center justify-around py-2 px-1 safe-bottom shadow-2xl"
        aria-label="Mobile Navigation"
      >
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={clsx(
                'flex-1 flex flex-col items-center justify-center py-1.5 px-1 relative transition-colors cursor-pointer select-none',
                isActive ? 'text-[#01A8B5]' : 'text-[#F4F7F8]/55 hover:text-[#F4F7F8]'
              )}
            >
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#01A8B5] text-[#090C0E] text-[9px] font-mono font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span
                className={clsx(
                  'text-[10px] tracking-wide mt-1 font-sans',
                  isActive ? 'font-semibold text-[#01A8B5]' : 'font-normal'
                )}
              >
                {item.mobileLabel || item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        clientEmail={clientInfo?.clientEmail}
      />
    </div>
  );
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalProvider>
      <PortalLayoutInner>{children}</PortalLayoutInner>
    </PortalProvider>
  );
}
