import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { getLocalizedPath, isEnglishPathname } from '../utils/localizedRoutes';

export type SiteLanguage = 'ar' | 'en';

type SiteLanguageContextValue = {
  language: SiteLanguage;
  setLanguage: (language: SiteLanguage) => void;
};

export const SiteLanguageContext = createContext<SiteLanguageContextValue | undefined>(undefined);

export function SiteLanguageProvider({ children }: { children: ReactNode }) {
  const language: SiteLanguage = typeof window !== 'undefined' && isEnglishPathname(window.location.pathname)
    ? 'en'
    : 'ar';
  const setLanguage = (nextLanguage: SiteLanguage) => {
    if (nextLanguage === language || typeof window === 'undefined') return;

    const localizedPath = getLocalizedPath(window.location.pathname, nextLanguage);
    window.location.assign(`${localizedPath}${window.location.search}${window.location.hash}`);
  };

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'ar';
    document.documentElement.dir = language === 'en' ? 'ltr' : 'rtl';
  }, [language]);

  return (
    <SiteLanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </SiteLanguageContext.Provider>
  );
}

export function useSiteLanguage() {
  const context = useContext(SiteLanguageContext);

  if (!context) {
    throw new Error('useSiteLanguage must be used within a SiteLanguageProvider');
  }

  return context;
}
