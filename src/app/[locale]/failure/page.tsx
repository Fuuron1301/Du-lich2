import {XCircle} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';

export default async function FailurePage({params}: {params: {locale: Locale}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'checkout'});

  return (
    <main className="mx-auto grid min-h-[70vh] max-w-3xl place-items-center px-4 py-16 text-center sm:px-6 lg:px-8">
      <section className="rounded-[2rem] bg-white p-8 shadow-soft sm:p-12">
        <XCircle className="mx-auto size-16 text-red-600" />
        <h1 className="mt-6 text-4xl font-black text-slate-950">{t('failureTitle')}</h1>
        <p className="mt-4 text-slate-600">{t('failureText')}</p>
        <Link href="/checkout" locale={params.locale} className="mt-8 inline-flex rounded-full bg-brand-600 px-6 py-4 text-sm font-black text-white">{t('title')}</Link>
      </section>
    </main>
  );
}
