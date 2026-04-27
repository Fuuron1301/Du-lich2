export const locales = ['en', 'de', 'zh'] as const;
export const defaultLocale = 'en';

export type Locale = (typeof locales)[number];

export const localeLabels: Record<Locale, string> = {
  en: 'English',
  de: 'Deutsch',
  zh: '中文'
};
