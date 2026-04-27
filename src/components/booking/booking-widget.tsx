'use client';

import {useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import {ShoppingCart} from 'lucide-react';
import {useRouter} from '@/i18n/navigation';
import {formatMoney} from '@/lib/money';
import type {Locale} from '@/i18n/routing';
import {AvailabilityCalendar, type AvailabilitySlot} from '@/components/tour/availability-calendar';

type CartItem = {
  tourId: string;
  title: string;
  slug: string;
  travelDate: string;
  guests: number;
  unitCents: number;
  currency: string;
};

export function BookingWidget({
  tourId,
  title,
  slug,
  currency,
  locale,
  availability
}: {
  tourId: string;
  title: string;
  slug: string;
  currency: string;
  locale: Locale;
  availability: AvailabilitySlot[];
}) {
  const t = useTranslations('detail');
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(availability[0]?.date ?? '');
  const [guests, setGuests] = useState(2);

  const selectedSlot = availability.find((item) => item.date === selectedDate) ?? availability[0];
  const unitCents = selectedSlot?.priceCents ?? 0;
  const totalCents = useMemo(() => unitCents * guests, [unitCents, guests]);

  function addToCart(goToCheckout = false) {
    if (!selectedSlot) return;

    const item: CartItem = {
      tourId,
      title,
      slug,
      travelDate: selectedSlot.date,
      guests,
      unitCents,
      currency
    };

    const current = JSON.parse(window.localStorage.getItem('bayvoyage_cart') ?? '[]') as CartItem[];
    const next = current.filter((entry) => !(entry.tourId === item.tourId && entry.travelDate === item.travelDate));
    next.push(item);
    window.localStorage.setItem('bayvoyage_cart', JSON.stringify(next));

    if (goToCheckout) {
      router.push('/checkout');
    }
  }

  const formattedSelectedDate = selectedSlot
    ? new Intl.DateTimeFormat(locale, {dateStyle: 'long'}).format(new Date(selectedSlot.date))
    : '';

  return (
    <aside id="booking" className="space-y-4">
      <AvailabilityCalendar
        slots={availability}
        currency={currency}
        locale={locale}
        selectedDate={selectedDate}
        onSelect={(slot) => setSelectedDate(slot.date)}
        seatsLabel={t('availableSeats')}
      />
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft lg:sticky lg:top-24">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-500">{t('from')}</p>
            <p className="text-3xl font-black text-brand-700">{formatMoney(unitCents, currency, locale)}</p>
            <p className="text-xs text-slate-500">{t('perPerson')}</p>
          </div>
          <ShoppingCart className="size-8 text-brand-600" />
        </div>
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{t('selectDate')}</p>
            <p className="mt-1 text-base font-black text-slate-900">{formattedSelectedDate || '—'}</p>
            {selectedSlot ? (
              <p className="mt-1 text-xs font-semibold text-slate-500">
                {selectedSlot.seatsRemaining} {t('availableSeats')}
              </p>
            ) : null}
          </div>
          <label className="block text-sm font-bold text-slate-700">
            {t('guests')}
            <input
              type="number"
              min={1}
              max={selectedSlot?.seatsRemaining ?? 30}
              value={guests}
              onChange={(event) => setGuests(Math.max(1, Number(event.target.value) || 1))}
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-slate-950"
            />
          </label>
          <div className="rounded-2xl bg-cyan-50 p-4">
            <div className="flex justify-between text-sm font-semibold text-slate-700">
              <span>{t('total')}</span>
              <span>{formatMoney(totalCents, currency, locale)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => addToCart(false)}
            disabled={!selectedSlot}
            className="w-full rounded-full border border-brand-600 px-5 py-3 text-sm font-bold text-brand-700 transition hover:bg-cyan-50 disabled:opacity-50"
          >
            {t('addToCart')}
          </button>
          <button
            type="button"
            onClick={() => addToCart(true)}
            disabled={!selectedSlot}
            className="w-full rounded-full bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-soft transition hover:bg-brand-700 disabled:opacity-50"
          >
            {t('checkout')}
          </button>
        </div>
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white p-3 shadow-soft md:hidden">
          <button
            type="button"
            onClick={() => addToCart(true)}
            disabled={!selectedSlot}
            className="w-full rounded-full bg-brand-600 px-5 py-4 text-sm font-black text-white disabled:opacity-50"
          >
            {t('bookNow')} · {formatMoney(totalCents, currency, locale)}
          </button>
        </div>
      </div>
    </aside>
  );
}
