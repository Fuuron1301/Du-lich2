import type {Metadata} from 'next';
import Image from 'next/image';
import {notFound} from 'next/navigation';
import {CheckCircle2, Clock, MapPin, Star, XCircle} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import {BookingWidget} from '@/components/booking/booking-widget';
import {Badge} from '@/components/ui/badge';
import type {Locale} from '@/i18n/routing';
import {formatMoney} from '@/lib/money';
import {tourJsonLd} from '@/lib/seo';
import {getTourBySlug, getTourTranslation} from '@/lib/tours';

export async function generateMetadata({params}: {params: {locale: Locale; slug: string}}): Promise<Metadata> {
  const tour = await getTourBySlug(params.slug);
  if (!tour || !tour.isPublished) return {};

  const translation = getTourTranslation(tour, params.locale);
  const image = tour.images[0];

  return {
    title: translation?.metaTitle ?? translation?.title,
    description: translation?.metaDesc ?? translation?.summary,
    openGraph: {
      title: translation?.metaTitle ?? translation?.title,
      description: translation?.metaDesc ?? translation?.summary,
      type: 'website',
      images: image ? [image.url] : []
    }
  };
}

export default async function TourDetailPage({params}: {params: {locale: Locale; slug: string}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'detail'});
  const tour = await getTourBySlug(params.slug);

  if (!tour || !tour.isPublished) {
    notFound();
  }

  const translation = getTourTranslation(tour, params.locale);
  const heroImage = tour.images[0];
  const included = tour.services.filter((item) => item.kind === 'INCLUDED');
  const excluded = tour.services.filter((item) => item.kind === 'EXCLUDED');
  const jsonLd = tourJsonLd(tour, params.locale);
  const availability = tour.availability.map((item) => ({
    id: item.id,
    date: item.date.toISOString(),
    seatsRemaining: item.seatsRemaining,
    priceCents: item.priceCents ?? tour.basePriceCents
  }));

  return (
    <main className="pb-20 md:pb-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}} />
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="flex flex-wrap gap-2">
                <Badge>{tour.destination}</Badge>
                <Badge className="bg-orange-100 text-orange-800">{tour.duration.replaceAll('_', ' ')}</Badge>
                <Badge className="bg-slate-100 text-slate-800">{tour.cruiseType}</Badge>
              </div>
              <h1 className="mt-5 text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">{translation?.title}</h1>
              <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{translation?.summary}</p>
              <div className="mt-6 flex flex-wrap gap-5 text-sm font-bold text-slate-600">
                <span className="inline-flex items-center gap-2"><Star className="size-5 fill-amber-400 text-amber-500" />{tour.rating.toFixed(1)} · {tour.reviewCount} {t('reviews')}</span>
                <span className="inline-flex items-center gap-2"><MapPin className="size-5 text-brand-600" />{tour.destination}</span>
                <span className="inline-flex items-center gap-2"><Clock className="size-5 text-brand-600" />{tour.duration.replaceAll('_', ' ')}</span>
              </div>
            </div>
            <div className="relative min-h-[320px] overflow-hidden rounded-[2rem] bg-cyan-50 shadow-soft">
              {heroImage ? <Image src={heroImage.url} alt={heroImage.alt} fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" /> : null}
            </div>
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
            <div className="mt-6 space-y-5">
              {tour.itinerary.map((item) => (
                <div key={item.id} className="rounded-2xl border border-slate-200 p-5">
                  <p className="text-sm font-black uppercase tracking-wide text-brand-700">Day {item.day} · {item.time}</p>
                  <h3 className="mt-2 text-lg font-black text-slate-950">{item.title}</h3>
                  <p className="mt-2 text-slate-600">{item.description}</p>
                </div>
              ))}
            </div>
          </article>
          <section className="grid gap-6 md:grid-cols-2">
            <article className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-black text-slate-950">{t('included')}</h2>
              <ul className="mt-5 space-y-3">
                {included.map((item) => <li key={item.id} className="flex gap-3 text-slate-700"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />{item.label}</li>)}
              </ul>
            </article>
            <article className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-black text-slate-950">{t('excluded')}</h2>
              <ul className="mt-5 space-y-3">
                {excluded.map((item) => <li key={item.id} className="flex gap-3 text-slate-700"><XCircle className="mt-0.5 size-5 shrink-0 text-red-500" />{item.label}</li>)}
              </ul>
            </article>
          </section>
          <article className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-black text-slate-950">{t('reviews')}</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {tour.reviews.map((review) => (
                <div key={review.id} className="rounded-2xl border border-slate-200 p-5">
                  <p className="font-black text-slate-950">{review.title}</p>
                  <p className="mt-1 text-sm font-bold text-amber-600">{review.rating}/5 · {review.author}</p>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{review.body}</p>
                </div>
              ))}
            </div>
          </article>
        </div>
        <div>
          <BookingWidget tourId={tour.id} title={translation?.title ?? tour.slug} slug={tour.slug} currency={tour.currency} locale={params.locale} availability={availability} />
          <p className="mt-4 rounded-2xl bg-cyan-50 p-4 text-sm font-semibold text-brand-800">{t('from')} {formatMoney(tour.basePriceCents, tour.currency, params.locale)} · {t('perPerson')}</p>
        </div>
      </section>
    </main>
  );
}
