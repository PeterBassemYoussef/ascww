import localizedRoutePaths from '../constants/localized-route-paths.json';
import type { SiteLanguage } from '../context/SiteLanguageContext';

const localizedRouteSet = new Set<string>(localizedRoutePaths);

export const SITE_ORIGIN = 'https://ascww.org';

export const normalizeRoutePath = (pathname: string): string => {
  if (!pathname) return '/';
  const withLeadingSlash = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const normalized = withLeadingSlash.replace(/\/{2,}/g, '/').replace(/\/+$/, '');
  return normalized || '/';
};

export const getUnlocalizedPath = (pathname: string): string => {
  const normalized = normalizeRoutePath(pathname);
  if (normalized === '/en') return '/';
  return normalized.startsWith('/en/') ? normalized.slice(3) || '/' : normalized;
};

export const isEnglishPathname = (pathname: string): boolean => (
  normalizeRoutePath(pathname) === '/en' || normalizeRoutePath(pathname).startsWith('/en/')
);

export const getLocalizedPath = (pathname: string, language: SiteLanguage): string => {
  const unlocalizedPath = getUnlocalizedPath(pathname);
  if (!localizedRouteSet.has(unlocalizedPath)) {
    return language === 'en' ? '/en/' : '/';
  }
  if (language === 'ar') return unlocalizedPath;
  return unlocalizedPath === '/' ? '/en/' : `/en${unlocalizedPath}`;
};

export const getCanonicalPath = (pathname: string, language: SiteLanguage): string => {
  const unlocalizedPath = getUnlocalizedPath(pathname);
  if (language === 'ar') return unlocalizedPath;
  return unlocalizedPath === '/' ? '/en/' : `/en${unlocalizedPath}`;
};

export const getHreflangAlternates = (pathname: string) => {
  const unlocalizedPath = getUnlocalizedPath(pathname);
  if (!localizedRouteSet.has(unlocalizedPath)) return [];

  const arabicUrl = `${SITE_ORIGIN}${unlocalizedPath === '/' ? '/' : unlocalizedPath}`;
  const englishPath = unlocalizedPath === '/' ? '/en/' : `/en${unlocalizedPath}`;

  return [
    { language: 'ar', url: arabicUrl },
    { language: 'en', url: `${SITE_ORIGIN}${englishPath}` },
    { language: 'x-default', url: arabicUrl },
  ];
};
