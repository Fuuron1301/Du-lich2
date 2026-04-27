import type {Metadata} from 'next';
import {CalendarDays, Receipt, Ship, Users} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {formatMoney} from '@/lib/money';
import {prisma} from '@/lib/prisma';
import {getTourTranslation} from '@/lib/tours';

export async function generateMetadata({params}: {params: {locale: Locale}}): Promise<Metadata> {
  const t = await getTranslations({locale: params.locale, namespace: 'admin'});
  return {title: t('title'), robots: {index: false, follow: false}};
}

export default async function AdminOverviewPage({params}: {params: {locale: Locale}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'admin'});
  const [tours, bookings, users, upcoming] = await Promise.all([
    prisma.tour.count(),
    prisma.booking.findMany({orderBy: {createdAt: 'desc'}, take: 8}),
    prisma.user.count(),
    prisma.availability.findMany({
      where: {date: {gte: new Date()}},
      orderBy: {date: 'asc'},
      take: 8,
      include: {tour: {include: {translations: true}}}
    })
  ]);
  const revenueCents = bookings.reduce(
    (sum, booking) => sum + (booking.status === 'CONFIRMED' ? booking.totalCents : 0),
    0
  );

  return (
    <div className="space-y-8">
      <header className="rounded-[2rem] bg-slate-950 p-8 text-white sm:p-12">
        <h1 className="text-3xl font-black sm:text-4xl">{t('title')}</h1>
        <p className="mt-3 max-w-3xl text-slate-300">{t('subtitle')}</p>
      </header>

      <section className="grid gap-4 md:grid-cols-4">
        <Stat icon={Ship} label={t('tours')} value={String(tours)} />
        <Stat icon={Receipt} label={t('bookings')} value={String(bookings.length)} />
        <Stat icon={Users} label={t('users')} value={String(users)} />
        <Stat icon={CalendarDays} label={t('revenue')} value={formatMoney(revenueCents, 'USD', params.locale)} />
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <article className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">{t('recentBookings')}</h2>
          <ul className="mt-4 space-y-3">
            {bookings.map((booking) => (
              <li key={booking.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-950">{booking.code}</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase text-slate-700">{booking.status}</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">{booking.customerName} · {booking.customerEmail}</p>
                <p className="mt-1 font-bold text-brand-700">{formatMoney(booking.totalCents, booking.currency, params.locale)}</p>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">{t('upcomingDepartures')}</h2>
          <ul className="mt-4 space-y-3">
            {upcoming.map((slot) => {
              const translation = getTourTranslation(slot.tour, params.locale);
              return (
                <li key={slot.id} className="rounded-2xl border border-slate-200 p-4">
                  <p className="font-black text-slate-950">{translation?.title ?? slot.tour.slug}</p>
                  <p className="text-sm text-slate-500">
                    {new Intl.DateTimeFormat(params.locale, {dateStyle: 'medium'}).format(slot.date)} ·{' '}
                    {slot.seatsRemaining}/{slot.seatsTotal} {t('seatsLeft')}
                  </p>
                </li>
              );
            })}
          </ul>
        </article>
      </section>
    </div>
  );
}

function Stat({icon: Icon, label, value}: {icon: typeof Ship; label: string; value: string}) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <Icon className="size-7 text-brand-600" />
      <p className="mt-4 text-sm font-bold text-slate-500">{label}</p>
      <p className="text-3xl font-black text-slate-950">{value}</p>
    </div>
  );
}
