import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {CheckoutClient} from '@/components/checkout/checkout-client';
import type {Locale} from '@/i18n/routing';

export async function generateMetadata({params}: {params: {locale: Locale}}): Promise<Metadata> {
  const t = await getTranslations({locale: params.locale, namespace: 'checkout'});
  return {title: t('metaTitle'), robots: {index: false, follow: false}};
}

export default async function CheckoutPage({params}: {params: {locale: Locale}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'checkout'});

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-4xl font-black text-slate-950">{t('title')}</h1>
        <p className="mt-3 text-slate-600">{t('subtitle')}</p>
      </div>
      <CheckoutClient locale={params.locale} />
    </main>
  );
}
