import {notFound} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import {TourForm} from '@/components/admin/tour-form';
import {prisma} from '@/lib/prisma';
import type {Locale} from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function AdminEditTourPage({params}: {params: {locale: Locale; id: string}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'admin'});
  const tour = await prisma.tour.findUnique({
    where: {id: params.id},
    include: {translations: true}
  });
  if (!tour) notFound();

  return (
    <div>
      <h1 className="text-3xl font-black text-slate-950">{t('editTour')}</h1>
      <p className="mt-2 text-slate-600">{tour.slug}</p>
      <div className="mt-8">
        <TourForm
          locale={params.locale}
          mode="edit"
          tourId={tour.id}
          initial={{
            slug: tour.slug,
            destination: tour.destination,
            duration: tour.duration,
            cruiseType: tour.cruiseType,
            basePriceCents: tour.basePriceCents,
            isPublished: tour.isPublished,
            translations: tour.translations.map((tt) => ({
              locale: tt.locale,
              title: tt.title,
              summary: tt.summary,
              description: tt.description,
              metaTitle: tt.metaTitle,
              metaDesc: tt.metaDesc
            }))
          }}
        />
      </div>
    </div>
  );
}
