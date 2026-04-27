import type {Metadata} from 'next';
import {CalendarDays, Download, Ship, TicketCheck, Users} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {assertAdmin} from '@/lib/auth';
import {formatMoney} from '@/lib/money';
import {prisma} from '@/lib/prisma';
import {getTourTranslation} from '@/lib/tours';

export async function generateMetadata({params}: {params: {locale: Locale}}): Promise<Metadata> {
  const t = await getTranslations({locale: params.locale, namespace: 'admin'});
  return {title: t('title'), robots: {index: false, follow: false}};
}

export default async function AdminPage({params}: {params: {locale: Locale}}) {
  assertAdmin(params.locale);

  const t = await getTranslations({locale: params.locale, namespace: 'admin'});
  const [tours, bookings, users, availability] = await Promise.all([
    prisma.tour.findMany({orderBy: {updatedAt: 'desc'}, include: {translations: true, availability: {where: {date: {gte: new Date()}}, take: 3, orderBy: {date: 'asc'}}}}),
    prisma.booking.findMany({orderBy: {createdAt: 'desc'}, take: 8, include: {items: {include: {tour: {include: {translations: true}}}}}}),
    prisma.user.findMany({orderBy: {createdAt: 'desc'}, take: 8, select: {id: true, email: true, name: true, role: true, createdAt: true}}),
    prisma.availability.findMany({where: {date: {gte: new Date()}}, orderBy: {date: 'asc'}, take: 10, include: {tour: {include: {translations: true}}}})
  ]);

  const revenueCents = bookings.reduce((sum, booking) => sum + (booking.status === 'CONFIRMED' ? booking.totalCents : 0), 0);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] bg-slate-950 p-8 text-white sm:p-12">
        <h1 className="text-4xl font-black sm:text-5xl">{t('title')}</h1>
        <p className="mt-4 max-w-3xl text-slate-300">{t('subtitle')}</p>
      </section>
      <section className="mt-8 grid gap-4 md:grid-cols-4">
        <div className="rounded-3xl bg-white p-5 shadow-sm"><Ship className="size-7 text-brand-600" /><p className="mt-4 text-sm font-bold text-slate-500">{t('tours')}</p><p className="text-3xl font-black text-slate-950">{tours.length}</p></div>
        <div className="rounded-3xl bg-white p-5 shadow-sm"><TicketCheck className="size-7 text-brand-600" /><p className="mt-4 text-sm font-bold text-slate-500">{t('bookings')}</p><p className="text-3xl font-black text-slate-950">{bookings.length}</p></div>
        <div className="rounded-3xl bg-white p-5 shadow-sm"><Users className="size-7 text-brand-600" /><p className="mt-4 text-sm font-bold text-slate-500">{t('users')}</p><p className="text-3xl font-black text-slate-950">{users.length}</p></div>
        <div className="rounded-3xl bg-white p-5 shadow-sm"><CalendarDays className="size-7 text-brand-600" /><p className="mt-4 text-sm font-bold text-slate-500">{t('revenue')}</p><p className="text-3xl font-black text-slate-950">{formatMoney(revenueCents, 'USD', params.locale)}</p></div>
      </section>
      <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
        <article className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-black text-slate-950">{t('tours')}</h2>
            <a href="/api/admin/bookings?export=csv" className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-sm font-bold text-white"><Download className="size-4" />{t('exportCsv')}</a>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-xs uppercase text-slate-500"><tr><th className="py-3">{t('tours')}</th><th>{t('status')}</th><th>{t('availability')}</th><th>{t('total')}</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {tours.map((tour) => {
                  const translation = getTourTranslation(tour, params.locale);
                  return <tr key={tour.id}><td className="py-4 font-bold text-slate-950">{translation?.title}</td><td>{tour.isPublished ? 'Published' : 'Hidden'}</td><td>{tour.availability.length}</td><td>{formatMoney(tour.basePriceCents, tour.currency, params.locale)}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </article>
        <article className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black text-slate-950">{t('availability')}</h2>
          <div className="mt-5 space-y-3">
            {availability.map((slot) => {
              const translation = getTourTranslation(slot.tour, params.locale);
              return <div key={slot.id} className="rounded-2xl border border-slate-200 p-4"><p className="font-bold text-slate-950">{translation?.title}</p><p className="text-sm text-slate-500">{new Intl.DateTimeFormat(params.locale, {dateStyle: 'medium'}).format(slot.date)} · {slot.seatsRemaining}/{slot.seatsTotal}</p></div>;
            })}
          </div>
        </article>
      </section>
      <section className="mt-8 grid gap-8 lg:grid-cols-2">
        <article className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black text-slate-950">{t('bookings')}</h2>
          <div className="mt-5 space-y-3">
            {bookings.map((booking) => <div key={booking.id} className="rounded-2xl border border-slate-200 p-4"><p className="font-black text-slate-950">{booking.code}</p><p className="text-sm text-slate-500">{booking.customerName} · {booking.status}</p><p className="mt-1 font-bold text-brand-700">{formatMoney(booking.totalCents, booking.currency, params.locale)}</p></div>)}
          </div>
        </article>
        <article className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black text-slate-950">{t('users')}</h2>
          <div className="mt-5 space-y-3">
            {users.map((user) => <div key={user.id} className="rounded-2xl border border-slate-200 p-4"><p className="font-black text-slate-950">{user.name}</p><p className="text-sm text-slate-500">{user.email} · {user.role}</p></div>)}
          </div>
        </article>
      </section>
    </main>
  );
}
