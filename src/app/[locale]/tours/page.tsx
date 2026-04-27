import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {getDestinationOptions, getTours} from '@/lib/tours';
import {TourCard} from '@/components/tour/tour-card';
import {TourFilters} from '@/components/tour/tour-filters';
import {Breadcrumbs} from '@/components/layout/breadcrumbs';

export const revalidate = 300;

export async function generateMetadata({params}: {params: {locale: Locale}}): Promise<Metadata> {
  const t = await getTranslations({locale: params.locale, namespace: 'tours'});
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    openGraph: {title: t('metaTitle'), description: t('metaDescription'), type: 'website'}
  };
}

type SearchParams = Record<string, string | undefined>;

export default async function ToursPage({
  params,
  searchParams
}: {
  params: {locale: Locale};
  searchParams: SearchParams;
}) {
  const t = await getTranslations({locale: params.locale, namespace: 'tours'});
  const tDetail = await getTranslations({locale: params.locale, namespace: 'detail'});

  const page = searchParams.page ? Math.max(1, Number(searchParams.page)) : 1;

  const [{items: tours, total, totalPages}, destinations] = await Promise.all([
    getTours({
      locale: params.locale,
      minPrice: searchParams.minPrice ? Number(searchParams.minPrice) : undefined,
      maxPrice: searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined,
      duration: searchParams.duration,
      destination: searchParams.destination,
      cruiseType: searchParams.cruiseType,
      sort: searchParams.sort,
      page
    }),
    getDestinationOptions()
  ]);

  function buildPageHref(targetPage: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (value && key !== 'page') params.set(key, value);
    }
    if (targetPage > 1) params.set('page', String(targetPage));
    const query = params.toString();
    return query ? `/tours?${query}` : '/tours';
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        locale={params.locale}
        items={[
          {label: tDetail('home'), href: '/'},
          {label: tDetail('tours'), href: '/tours'}
        ]}
      />
      <section className="mt-4 rounded-[2rem] bg-gradient-to-br from-brand-700 to-slate-950 p-8 text-white sm:p-12">
        <h1 className="text-4xl font-black sm:text-5xl">{t('title')}</h1>
        <p className="mt-4 max-w-2xl text-cyan-50">{t('subtitle')}</p>
      </section>

      <div className="mt-8">
        <TourFilters
          search={{
            minPrice: searchParams.minPrice,
            maxPrice: searchParams.maxPrice,
            duration: searchParams.duration,
            destination: searchParams.destination,
            cruiseType: searchParams.cruiseType,
            sort: searchParams.sort
          }}
          destinations={destinations}
          locale={params.locale}
        />
      </div>

      <p className="mt-6 text-sm font-bold text-slate-600">
        {t('showingResults', {count: total})}
      </p>

      {tours.length ? (
        <section className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tours.map((tour) => (
            <TourCard key={tour.id} tour={tour} locale={params.locale} />
          ))}
        </section>
      ) : (
        <p className="mt-8 rounded-3xl bg-white p-8 text-center text-slate-600">{t('noResults')}</p>
      )}

      {totalPages > 1 ? (
        <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
          {Array.from({length: totalPages}).map((_, idx) => {
            const targetPage = idx + 1;
            const isActive = targetPage === page;
            return (
              <Link
                key={targetPage}
                href={buildPageHref(targetPage) as never}
                locale={params.locale}
                className={`grid size-10 place-items-center rounded-full text-sm font-bold transition ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-soft'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-600 hover:text-brand-700'
                }`}
              >
                {targetPage}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </main>
  );
}
