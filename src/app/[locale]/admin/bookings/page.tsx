import {getTranslations} from 'next-intl/server';
import {Download} from 'lucide-react';
import {prisma} from '@/lib/prisma';
import {formatMoney} from '@/lib/money';
import {getTourTranslation} from '@/lib/tours';
import type {Locale} from '@/i18n/routing';

export const dynamic = 'force-dynamic';

const STATUSES = ['ALL', 'PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'FAILED'] as const;

export default async function AdminBookingsPage({
  params,
  searchParams
}: {
  params: {locale: Locale};
  searchParams: {status?: string; q?: string};
}) {
  const t = await getTranslations({locale: params.locale, namespace: 'admin'});
  const status = searchParams.status && (STATUSES as readonly string[]).includes(searchParams.status) ? searchParams.status : 'ALL';
  const q = searchParams.q?.trim() ?? '';

  const where = {
    ...(status !== 'ALL'
      ? {status: status as 'PENDING_PAYMENT' | 'CONFIRMED' | 'CANCELLED' | 'FAILED'}
      : {}),
    ...(q
      ? {
          OR: [
            {code: {contains: q, mode: 'insensitive' as const}},
            {customerName: {contains: q, mode: 'insensitive' as const}},
            {customerEmail: {contains: q, mode: 'insensitive' as const}}
          ]
        }
      : {})
  };

  const bookings = await prisma.booking.findMany({
    where,
    orderBy: {createdAt: 'desc'},
    include: {items: {include: {tour: {include: {translations: true}}}}}
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-black text-slate-950">{t('bookings')}</h1>
        <a
          href="/api/admin/bookings?export=csv"
          className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white"
        >
          <Download className="size-4" /> {t('exportCsv')}
        </a>
      </div>

      <form action="" className="mt-6 grid gap-3 rounded-3xl bg-white p-4 shadow-sm sm:grid-cols-[1fr_220px_140px]">
        <input
          name="q"
          defaultValue={q}
          placeholder={t('searchPlaceholder')}
          className="rounded-2xl border border-slate-200 px-4 py-3"
        />
        <select name="status" defaultValue={status} className="rounded-2xl border border-slate-200 px-4 py-3">
          {STATUSES.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
        <button type="submit" className="rounded-full bg-brand-600 px-5 py-3 text-sm font-black text-white">
          {t('apply')}
        </button>
      </form>

      <div className="mt-6 overflow-x-auto rounded-3xl bg-white shadow-sm">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-4">{t('code')}</th>
              <th className="px-5 py-4">{t('customer')}</th>
              <th className="px-5 py-4">{t('items')}</th>
              <th className="px-5 py-4">{t('status')}</th>
              <th className="px-5 py-4">{t('total')}</th>
              <th className="px-5 py-4">{t('date')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td className="px-5 py-4 font-black text-slate-950">{booking.code}</td>
                <td className="px-5 py-4 text-slate-700">
                  {booking.customerName}
                  <br />
                  <span className="text-xs text-slate-500">{booking.customerEmail}</span>
                </td>
                <td className="px-5 py-4 text-slate-700">
                  {booking.items
                    .map((item) => getTourTranslation(item.tour, params.locale)?.title ?? item.tour.slug)
                    .join(', ')}
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase text-slate-700">{booking.status}</span>
                </td>
                <td className="px-5 py-4 font-bold text-slate-950">{formatMoney(booking.totalCents, booking.currency, params.locale)}</td>
                <td className="px-5 py-4 text-slate-500">{new Intl.DateTimeFormat(params.locale, {dateStyle: 'short'}).format(booking.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
