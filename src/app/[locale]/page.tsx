import type {Metadata} from 'next';
import Image from 'next/image';
import {ArrowRight, CalendarCheck, Filter, ShieldCheck} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {getFeaturedTours} from '@/lib/tours';
import {organizationJsonLd, websiteJsonLd} from '@/lib/seo';
import {TourCard} from '@/components/tour/tour-card';

export const revalidate = 300;

export async function generateMetadata({params}: {params: {locale: Locale}}): Promise<Metadata> {
  const t = await getTranslations({locale: params.locale, namespace: 'home'});

  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    openGraph: {
      title: t('metaTitle'),
      description: t('metaDescription'),
      type: 'website',
      images: ['/images/bay-sunrise.svg']
    }
  };
}

export default async function HomePage({params}: {params: {locale: Locale}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'home'});
  const tours = await getFeaturedTours(params.locale);
  const organizationLd = organizationJsonLd(params.locale);
  const websiteLd = websiteJsonLd(params.locale);

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(organizationLd)}} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(websiteLd)}} />
      <section className="relative overflow-hidden bg-gradient-to-br from-cyan-50 via-white to-orange-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div className="flex flex-col justify-center">
            <p className="mb-4 inline-flex w-fit rounded-full bg-white px-4 py-2 text-sm font-bold text-brand-700 shadow-sm">{t('heroEyebrow')}</p>
            <h1 className="max-w-3xl text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">{t('heroTitle')}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">{t('heroText')}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/tours" locale={params.locale} className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-4 text-sm font-black text-white shadow-soft transition hover:bg-brand-700">
                {t('heroCta')} <ArrowRight className="size-4" />
              </Link>
              <a href="#how" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-4 text-sm font-black text-slate-800 transition hover:border-brand-600 hover:text-brand-700">{t('secondaryCta')}</a>
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-3xl bg-white p-4 shadow-sm"><dt className="text-2xl font-black text-slate-950">24+</dt><dd className="text-xs font-semibold text-slate-500">{t('statsTours')}</dd></div>
              <div className="rounded-3xl bg-white p-4 shadow-sm"><dt className="text-2xl font-black text-slate-950">8k</dt><dd className="text-xs font-semibold text-slate-500">{t('statsGuests')}</dd></div>
              <div className="rounded-3xl bg-white p-4 shadow-sm"><dt className="text-2xl font-black text-slate-950">24/7</dt><dd className="text-xs font-semibold text-slate-500">{t('statsSupport')}</dd></div>
            </dl>
          </div>
          <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] shadow-soft">
            <Image src="/images/emerald-lagoon.svg" alt="Original bay cruise hero illustration" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-black text-slate-950 sm:text-4xl">{t('featured')}</h2>
          <p className="mt-3 text-slate-600">{t('featuredText')}</p>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {tours.map((tour) => <TourCard key={tour.id} tour={tour} locale={params.locale} />)}
        </div>
      </section>
      <section id="how" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-slate-950">{t('stepsTitle')}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl bg-slate-50 p-6"><Filter className="size-8 text-brand-600" /><p className="mt-4 font-bold text-slate-800">{t('step1')}</p></div>
            <div className="rounded-3xl bg-slate-50 p-6"><CalendarCheck className="size-8 text-brand-600" /><p className="mt-4 font-bold text-slate-800">{t('step2')}</p></div>
            <div className="rounded-3xl bg-slate-50 p-6"><ShieldCheck className="size-8 text-brand-600" /><p className="mt-4 font-bold text-slate-800">{t('step3')}</p></div>
          </div>
        </div>
      </section>
    </main>
  );
}
