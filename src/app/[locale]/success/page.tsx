import {CheckCircle2} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';

export default async function SuccessPage({params, searchParams}: {params: {locale: Locale}; searchParams: {booking?: string; session_id?: string}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'checkout'});

  return (
    <main className="mx-auto grid min-h-[70vh] max-w-3xl place-items-center px-4 py-16 text-center sm:px-6 lg:px-8">
      <section className="rounded-[2rem] bg-white p-8 shadow-soft sm:p-12">
        <CheckCircle2 className="mx-auto size-16 text-emerald-600" />
        <h1 className="mt-6 text-4xl font-black text-slate-950">{t('successTitle')}</h1>
        <p className="mt-4 text-slate-600">{t('successText')}</p>
        {searchParams.booking ? <p className="mt-4 rounded-2xl bg-cyan-50 px-4 py-3 font-black text-brand-700">{searchParams.booking}</p> : null}
        <Link href="/tours" locale={params.locale} className="mt-8 inline-flex rounded-full bg-brand-600 px-6 py-4 text-sm font-black text-white">Tours</Link>
      </section>
    </main>
  );
}
