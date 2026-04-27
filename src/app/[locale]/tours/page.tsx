import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {getTours} from '@/lib/tours';
import {TourCard} from '@/components/tour/tour-card';

export async function generateMetadata({params}: {params: {locale: Locale}}): Promise<Metadata> {
  const t = await getTranslations({locale: params.locale, namespace: 'tours'});
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    openGraph: {title: t('metaTitle'), description: t('metaDescription'), type: 'website'}
  };
}

export default async function ToursPage({params, searchParams}: {params: {locale: Locale}; searchParams: Record<string, string | undefined>}) {
  const t = await getTranslations({locale: params.locale, namespace: 'tours'});
  const tours = await getTours({
    locale: params.locale,
    minPrice: searchParams.minPrice ? Number(searchParams.minPrice) : undefined,
    maxPrice: searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined,
    duration: searchParams.duration,
    destination: searchParams.destination,
    cruiseType: searchParams.cruiseType,
    sort: searchParams.sort
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] bg-gradient-to-br from-brand-700 to-slate-950 p-8 text-white sm:p-12">
        <h1 className="text-4xl font-black sm:text-5xl">{t('title')}</h1>
        <p className="mt-4 max-w-2xl text-cyan-50">{t('subtitle')}</p>
      </section>
      <form className="mt-8 grid gap-4 rounded-3xl bg-white p-5 shadow-sm md:grid-cols-6">
        <label className="text-sm font-bold text-slate-700">{t('price')}<input name="minPrice" defaultValue={searchParams.minPrice} placeholder="Min" className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-3" /></label>
        <label className="text-sm font-bold text-slate-700">{t('price')}<input name="maxPrice" defaultValue={searchParams.maxPrice} placeholder="Max" className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-3" /></label>
        <label className="text-sm font-bold text-slate-700">{t('duration')}<select name="duration" defaultValue={searchParams.duration ?? ''} className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-3"><option value="">{t('all')}</option><option value="ONE_DAY">{t('oneDay')}</option><option value="TWO_DAYS_ONE_NIGHT">{t('twoDays')}</option><option value="THREE_DAYS_TWO_NIGHTS">{t('threeDays')}</option></select></label>
        <label className="text-sm font-bold text-slate-700">{t('destination')}<select name="destination" defaultValue={searchParams.destination ?? ''} className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-3"><option value="">{t('all')}</option><option>Halong Bay</option><option>Lan Ha Bay</option><option>Bai Tu Long Bay</option></select></label>
        <label className="text-sm font-bold text-slate-700">{t('type')}<select name="cruiseType" defaultValue={searchParams.cruiseType ?? ''} className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-3"><option value="">{t('all')}</option><option value="LUXURY">{t('luxury')}</option><option value="BUDGET">{t('budget')}</option><option value="FAMILY">{t('family')}</option></select></label>
        <label className="text-sm font-bold text-slate-700">{t('sort')}<select name="sort" defaultValue={searchParams.sort ?? 'popularity'} className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-3"><option value="popularity">{t('popularity')}</option><option value="price_asc">{t('priceAsc')}</option><option value="price_desc">{t('priceDesc')}</option><option value="rating">{t('rating')}</option></select></label>
        <button className="rounded-full bg-brand-600 px-5 py-3 text-sm font-black text-white md:col-span-6">{t('filters')}</button>
      </form>
      {tours.length ? <section className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{tours.map((tour) => <TourCard key={tour.id} tour={tour} locale={params.locale} />)}</section> : <p className="mt-8 rounded-3xl bg-white p-8 text-center text-slate-600">{t('noResults')}</p>}
    </main>
  );
}
