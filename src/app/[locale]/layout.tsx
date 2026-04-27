import type {ReactNode} from 'react';
import {NextIntlClientProvider} from 'next-intl';
import {getMessages} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {Footer} from '@/components/layout/footer';
import {Header} from '@/components/layout/header';
import {locales, type Locale} from '@/i18n/routing';

export function generateStaticParams() {
  return locales.map((locale) => ({locale}));
}

export default async function LocaleLayout({children, params}: {children: ReactNode; params: {locale: Locale}}) {
  if (!locales.includes(params.locale)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <Header locale={params.locale} />
      {children}
      <Footer locale={params.locale} />
    </NextIntlClientProvider>
  );
}
