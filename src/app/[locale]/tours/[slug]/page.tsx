import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {CheckCircle2, Clock, MapPin, XCircle} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import {BookingWidget} from '@/components/booking/booking-widget';
import {Badge} from '@/components/ui/badge';
import {Breadcrumbs} from '@/components/layout/breadcrumbs';
import {ImageGallery} from '@/components/tour/image-gallery';
import {ItineraryTimeline} from '@/components/tour/itinerary-timeline';
import {ReviewSummary} from '@/components/tour/review-summary';
import type {Locale} from '@/i18n/routing';
import {formatMoney} from '@/lib/money';
import {breadcrumbJsonLd, tourJsonLd} from '@/lib/seo';
import {getTourBySlug, getTourTranslation} from '@/lib/tours';
import {prisma} from '@/lib/prisma';
import {locales} from '@/i18n/routing';

export const revalidate = 600;

export async function generateStaticParams() {
  const tours = await prisma.tour
    .findMany({where: {isPublished: true}, select: {slug: true}})
    .catch(() => []);
  return tours.flatMap((tour) => locales.map((locale) => ({locale, slug: tour.slug})));
}

const DURATION_LABEL_KEYS: Record<string, 'oneDay' | 'twoDays' | 'threeDays'> = {
  ONE_DAY: 'oneDay',
  TWO_DAYS_ONE_NIGHT: 'twoDays',
  THREE_DAYS_TWO_NIGHTS: 'threeDays'
};

const TYPE_LABEL_KEYS: Record<string, 'luxury' | 'budget' | 'family'> = {
  LUXURY: 'luxury',
  BUDGET: 'budget',
  FAMILY: 'family'
};

export async function generateMetadata({params}: {params: {locale: Locale; slug: string}}): Promise<Metadata> {
  const tour = await getTourBySlug(params.slug);
  if (!tour || !tour.isPublished) return {};

  const translation = getTourTranslation(tour, params.locale);
  const image = tour.images[0];

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';
  const canonical = `${baseUrl}/${params.locale}/tours/${tour.slug}`;
  const languageAlternates = Object.fromEntries(
    locales.map((locale) => [locale, `${baseUrl}/${locale}/tours/${tour.slug}`])
  );

  return {
    title: translation?.metaTitle ?? translation?.title,
    description: translation?.metaDesc ?? translation?.summary,
    alternates: {canonical, languages: languageAlternates},
    openGraph: {
      title: translation?.metaTitle ?? translation?.title,
      description: translation?.metaDesc ?? translation?.summary,
      type: 'website',
      url: canonical,
      images: image ? [image.url] : []
    },
    twitter: {
      card: 'summary_large_image',
      title: translation?.metaTitle ?? translation?.title,
      description: translation?.metaDesc ?? translation?.summary,
      images: image ? [image.url] : []
    }
  };
}

export default async function TourDetailPage({params}: {params: {locale: Locale; slug: string}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'detail'});
  const tTours = await getTranslations({locale: params.locale, namespace: 'tours'});
  const tour = await getTourBySlug(params.slug);

  if (!tour || !tour.isPublished) {
    notFound();
  }

  const translation = getTourTranslation(tour, params.locale);
  const included = tour.services.filter((item) => item.kind === 'INCLUDED');
  const excluded = tour.services.filter((item) => item.kind === 'EXCLUDED');
  const tourLd = tourJsonLd(tour, params.locale);
  const breadcrumbLd = breadcrumbJsonLd([
    {label: t('home'), href: `/${params.locale}`},
    {label: t('tours'), href: `/${params.locale}/tours`},
    {label: translation?.title ?? tour.slug, href: `/${params.locale}/tours/${tour.slug}`}
  ]);

  const availability = tour.availability.map((item) => ({
    id: item.id,
    date: item.date.toISOString(),
    seatsRemaining: item.seatsRemaining,
    priceCents: item.priceCents ?? tour.basePriceCents
  }));

  const durationLabel = tTours(DURATION_LABEL_KEYS[tour.duration] ?? 'oneDay');
  const typeLabel = tTours(TYPE_LABEL_KEYS[tour.cruiseType] ?? 'luxury');

  const galleryImages = tour.images.length
    ? tour.images.map((image) => ({id: image.id, url: image.url, alt: image.alt}))
    : [];

  return (
    <main className="pb-24 md:pb-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(tourLd)}} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(breadcrumbLd)}} />

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Breadcrumbs
            locale={params.locale}
            items={[
              {label: t('home'), href: '/'},
              {label: t('tours'), href: '/tours'},
              {label: translation?.title ?? tour.slug}
            ]}
          />
          <div className="mt-4 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="flex flex-wrap gap-2">
                <Badge>{tour.destination}</Badge>
                <Badge className="bg-orange-100 text-orange-800">{durationLabel}</Badge>
                <Badge className="bg-slate-100 text-slate-800">{typeLabel}</Badge>
              </div>
              <h1 className="mt-5 text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">
                {translation?.title}
              </h1>
              <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{translation?.summary}</p>
              <div className="mt-6 flex flex-wrap gap-5 text-sm font-bold text-slate-600">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="size-5 text-brand-600" />
                  {tour.destination}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock className="size-5 text-brand-600" />
                  {durationLabel}
                </span>
              </div>
            </div>
            <ImageGallery images={galleryImages} />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
        <div className="space-y-8">
          <article className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-black text-slate-950">{t('overview')}</h2>
            <p className="mt-4 whitespace-pre-line leading-8 text-slate-600">{translation?.description}</p>
          </article>

          <article className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-black text-slate-950">{t('itinerary')}</h2>
            <div className="mt-6">
              <ItineraryTimeline items={tour.itinerary} dayLabel="Day" />
            </div>
          </article>

          <section className="grid gap-6 md:grid-cols-2">
            <article className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-black text-slate-950">{t('included')}</h2>
              <ul className="mt-5 space-y-3">
                {included.map((item) => (
                  <li key={item.id} className="flex gap-3 text-slate-700">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                    {item.label}
                  </li>
                ))}
              </ul>
            </article>
            <article className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-black text-slate-950">{t('excluded')}</h2>
              <ul className="mt-5 space-y-3">
                {excluded.map((item) => (
                  <li key={item.id} className="flex gap-3 text-slate-700">
                    <XCircle className="mt-0.5 size-5 shrink-0 text-red-500" />
                    {item.label}
                  </li>
                ))}
              </ul>
            </article>
          </section>

          <article className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-black text-slate-950">{t('reviews')}</h2>
            <div className="mt-6">
              <ReviewSummary
                rating={tour.rating}
                reviewCount={tour.reviewCount}
                reviews={tour.reviews}
                label={tTours('reviews')}
              />
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {tour.reviews.map((review) => (
                <div key={review.id} className="rounded-2xl border border-slate-200 p-5">
                  <p className="font-black text-slate-950">{review.title}</p>
                  <p className="mt-1 text-sm font-bold text-amber-600">
                    {review.rating}/5 · {review.author}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{review.body}</p>
                </div>
              ))}
            </div>
          </article>
        </div>

        <div>
          <BookingWidget
            tourId={tour.id}
            title={translation?.title ?? tour.slug}
            slug={tour.slug}
            currency={tour.currency}
            locale={params.locale}
            availability={availability}
          />
          <p className="mt-4 rounded-2xl bg-cyan-50 p-4 text-sm font-semibold text-brand-800">
            {t('from')} {formatMoney(tour.basePriceCents, tour.currency, params.locale)} · {t('perPerson')}
          </p>
        </div>
      </section>
    </main>
  );
}
