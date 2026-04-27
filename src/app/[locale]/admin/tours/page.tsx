import {getTranslations} from 'next-intl/server';
import {Plus} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {prisma} from '@/lib/prisma';
import {formatMoney} from '@/lib/money';
import {getTourTranslation} from '@/lib/tours';

export const dynamic = 'force-dynamic';

export default async function AdminToursPage({params}: {params: {locale: Locale}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'admin'});
  const tours = await prisma.tour.findMany({
    orderBy: {updatedAt: 'desc'},
    include: {translations: true, availability: {where: {date: {gte: new Date()}}, take: 5}}
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-black text-slate-950">{t('tours')}</h1>
        <Link
          href="/admin/tours/new"
          locale={params.locale}
          className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-sm font-bold text-white"
        >
          <Plus className="size-4" /> {t('createTour')}
        </Link>
      </div>
      <div className="mt-6 overflow-x-auto rounded-3xl bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-4">{t('tour')}</th>
              <th className="px-5 py-4">{t('destination')}</th>
              <th className="px-5 py-4">{t('basePrice')}</th>
              <th className="px-5 py-4">{t('upcoming')}</th>
              <th className="px-5 py-4">{t('status')}</th>
              <th className="px-5 py-4 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tours.map((tour) => {
              const translation = getTourTranslation(tour, params.locale);
              return (
                <tr key={tour.id}>
                  <td className="px-5 py-4">
                    <p className="font-black text-slate-950">{translation?.title ?? tour.slug}</p>
                    <p className="text-xs text-slate-500">{tour.slug}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-700">{tour.destination}</td>
                  <td className="px-5 py-4 font-bold text-slate-950">{formatMoney(tour.basePriceCents, tour.currency, params.locale)}</td>
                  <td className="px-5 py-4 text-slate-700">{tour.availability.length}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${tour.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                      {tour.isPublished ? t('published') : t('hidden')}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/admin/tours/${tour.id}/edit`}
                      locale={params.locale}
                      className="inline-flex rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      {t('edit')}
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
