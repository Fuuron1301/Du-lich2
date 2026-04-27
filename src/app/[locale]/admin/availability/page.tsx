import {getTranslations} from 'next-intl/server';
import {AvailabilityEditor} from '@/components/admin/availability-editor';
import {prisma} from '@/lib/prisma';
import {getTourTranslation} from '@/lib/tours';
import type {Locale} from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function AdminAvailabilityPage({params}: {params: {locale: Locale}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'admin'});
  const tours = await prisma.tour.findMany({
    where: {isPublished: true},
    orderBy: {updatedAt: 'desc'},
    include: {translations: true, availability: {orderBy: {date: 'asc'}}}
  });

  const tourSummaries = tours.map((tour) => ({
    id: tour.id,
    slug: tour.slug,
    title: getTourTranslation(tour, params.locale)?.title ?? tour.slug,
    basePriceCents: tour.basePriceCents,
    currency: tour.currency,
    availability: tour.availability.map((slot) => ({
      id: slot.id,
      date: slot.date.toISOString(),
      seatsTotal: slot.seatsTotal,
      seatsRemaining: slot.seatsRemaining,
      priceCents: slot.priceCents
    }))
  }));

  return (
    <div>
      <h1 className="text-3xl font-black text-slate-950">{t('availability')}</h1>
      <p className="mt-2 text-slate-600">{t('availabilityIntro')}</p>
      <div className="mt-8">
        <AvailabilityEditor locale={params.locale} tours={tourSummaries} />
      </div>
    </div>
  );
}
