export const locales = ['en', 'vi', 'de', 'zh'] as const;
export const defaultLocale = 'en';

export type Locale = (typeof locales)[number];

export const localeLabels: Record<Locale, string> = {
  en: 'English',
  vi: 'Tiếng Việt',
  de: 'Deutsch',
  zh: '中文'
};
