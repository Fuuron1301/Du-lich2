import {notFound} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import {prisma} from '@/lib/prisma';
import {formatMoney} from '@/lib/money';
import {refundTierFor} from '@/lib/refund-policy';
import {BookingCancelButton} from '@/components/booking/booking-cancel-button';
import type {Locale} from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function BookingDetailPage({
  params,
  searchParams
}: {
  params: {locale: Locale; code: string};
  searchParams: {email?: string};
}) {
  const t = await getTranslations({locale: params.locale, namespace: 'bookingLookup'});
  if (!searchParams.email) notFound();
  const booking = await prisma.booking.findUnique({
    where: {code: params.code},
    include: {items: {include: {tour: {include: {translations: true}}}}}
  });
  if (!booking || booking.customerEmail.toLowerCase() !== searchParams.email.toLowerCase()) {
    notFound();
  }

  const earliest = booking.items.reduce<Date>(
    (acc, item) => (item.travelDate < acc ? item.travelDate : acc),
    booking.items[0]?.travelDate ?? new Date()
  );
  const tier = refundTierFor(earliest);
  const refundCents = Math.floor((booking.totalCents * tier.refundPercent) / 100);
  const formatter = new Intl.DateTimeFormat(params.locale, {dateStyle: 'long'});

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold text-slate-500">{t('detailEyebrow')}</p>
      <h1 className="mt-2 text-3xl font-black text-slate-950">{booking.code}</h1>
      <p className="mt-2 text-slate-600">
        {booking.customerName} · {booking.customerEmail}
      </p>
      <p className="mt-2 inline-flex rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-700">
        {booking.status}
      </p>

      <section className="mt-8 space-y-3">
        {booking.items.map((item) => (
          <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-bold text-slate-950">{item.tour.translations.find((tt) => tt.locale === params.locale)?.title ?? item.tour.slug}</p>
            <p className="mt-1 text-sm text-slate-500">
              {formatter.format(item.travelDate)} · {item.guests} {t('guests')}
            </p>
            <p className="mt-2 font-black text-brand-700">{formatMoney(item.totalCents, booking.currency, params.locale)}</p>
          </article>
        ))}
      </section>

      <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
        <div className="flex justify-between text-sm font-semibold text-slate-700">
          <span>{t('subtotal')}</span>
          <span>{formatMoney(booking.subtotalCents, booking.currency, params.locale)}</span>
        </div>
        {booking.discountCents > 0 ? (
          <div className="mt-2 flex justify-between text-sm font-semibold text-emerald-700">
            <span>{t('discount')}</span>
            <span>-{formatMoney(booking.discountCents, booking.currency, params.locale)}</span>
          </div>
        ) : null}
        <div className="mt-4 flex justify-between text-xl font-black text-slate-950">
          <span>{t('total')}</span>
          <span>{formatMoney(booking.totalCents, booking.currency, params.locale)}</span>
        </div>
      </section>

      {booking.status !== 'CANCELLED' ? (
        <section className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-lg font-black text-slate-950">{t('cancel')}</h2>
          <p className="mt-2 text-sm text-slate-600">
            {t('refundExplain', {percent: tier.refundPercent})} ·{' '}
            <strong className="text-slate-900">{formatMoney(refundCents, booking.currency, params.locale)}</strong>
          </p>
          <BookingCancelButton code={booking.code} email={booking.customerEmail} />
        </section>
      ) : null}
    </main>
  );
}
