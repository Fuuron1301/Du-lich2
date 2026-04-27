import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {BookingLookupForm} from '@/components/booking/booking-lookup-form';
import type {Locale} from '@/i18n/routing';

export async function generateMetadata({params}: {params: {locale: Locale}}): Promise<Metadata> {
  const t = await getTranslations({locale: params.locale, namespace: 'bookingLookup'});
  return {title: t('metaTitle'), robots: {index: false, follow: false}};
}

export default async function BookingsLookupPage({params}: {params: {locale: Locale}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'bookingLookup'});
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-black text-slate-950">{t('title')}</h1>
      <p className="mt-3 text-slate-600">{t('subtitle')}</p>
      <div className="mt-8">
        <BookingLookupForm locale={params.locale} />
      </div>
    </main>
  );
}
