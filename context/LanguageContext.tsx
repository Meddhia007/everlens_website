'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Language, Translations, translations } from '@/lib/translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: Translations;
  isHydrated: boolean;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'dna_lang';
const COOKIE_KEY = 'dna_lang';

const VALID_LANGUAGES: Language[] = ['fr', 'en', 'ar'];

/**
 * Default language is French ('fr').
 * Only switches if the visitor has explicitly selected a language before.
 */
function getStoredLanguage(): Language {
  if (typeof window === 'undefined') return 'fr';

  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (saved && VALID_LANGUAGES.includes(saved)) {
      return saved;
    }

    const cookieMatch = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_KEY}=([^;]*)`));
    const cookieLang = cookieMatch ? (decodeURIComponent(cookieMatch[1]) as Language) : null;
    if (cookieLang && VALID_LANGUAGES.includes(cookieLang)) {
      return cookieLang;
    }
  } catch {
    // Fallback to French default
  }

  return 'fr';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('fr');
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  useEffect(() => {
    const initial = getStoredLanguage();
    setLanguageState(initial);
    setIsHydrated(true);

    if (typeof document !== 'undefined') {
      document.documentElement.lang = initial;
      document.documentElement.dir = initial === 'ar' ? 'rtl' : 'ltr';
    }
  }, []);

  const setLanguage = useCallback((newLang: Language) => {
    if (!VALID_LANGUAGES.includes(newLang)) return;
    setLanguageState(newLang);

    try {
      localStorage.setItem(STORAGE_KEY, newLang);
      document.cookie = `${COOKIE_KEY}=${newLang};path=/;max-age=31536000;SameSite=Lax`;
      if (typeof document !== 'undefined') {
        document.documentElement.lang = newLang;
        document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    const nextIdx = (VALID_LANGUAGES.indexOf(language) + 1) % VALID_LANGUAGES.length;
    setLanguage(VALID_LANGUAGES[nextIdx]);
  }, [language, setLanguage]);

  const activeTranslations = translations[language] || translations.fr;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t: activeTranslations,
        isHydrated,
        isRTL: language === 'ar',
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
