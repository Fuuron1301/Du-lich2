'use client';

import {useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import {ShoppingCart} from 'lucide-react';
import {useRouter} from '@/i18n/navigation';
import {formatMoney} from '@/lib/money';
import type {Locale} from '@/i18n/routing';

type AvailabilityOption = {
  id: string;
  date: string;
  seatsRemaining: number;
  priceCents: number;
};

type CartItem = {
  tourId: string;
  title: string;
  slug: string;
  travelDate: string;
  guests: number;
  unitCents: number;
  currency: string;
};

export function BookingWidget({tourId, title, slug, currency, locale, availability}: {tourId: string; title: string; slug: string; currency: string; locale: Locale; availability: AvailabilityOption[]}) {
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

  return (
    <aside id="booking" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">{t('from')}</p>
          <p className="text-3xl font-black text-brand-700">{formatMoney(unitCents, currency, locale)}</p>
          <p className="text-xs text-slate-500">{t('perPerson')}</p>
        </div>
        <ShoppingCart className="size-8 text-brand-600" />
      </div>
      <div className="mt-6 space-y-4">
        <label className="block text-sm font-bold text-slate-700">
          {t('selectDate')}
          <select value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-950">
            {availability.map((item) => (
              <option key={item.id} value={item.date}>
                {new Intl.DateTimeFormat(locale, {dateStyle: 'medium'}).format(new Date(item.date))} · {item.seatsRemaining} {t('availableSeats')}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-bold text-slate-700">
          {t('guests')}
          <input type="number" min={1} max={selectedSlot?.seatsRemaining ?? 30} value={guests} onChange={(event) => setGuests(Number(event.target.value))} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-slate-950" />
        </label>
        <div className="rounded-2xl bg-cyan-50 p-4">
          <div className="flex justify-between text-sm font-semibold text-slate-700"><span>{t('total')}</span><span>{formatMoney(totalCents, currency, locale)}</span></div>
        </div>
        <button type="button" onClick={() => addToCart(false)} className="w-full rounded-full border border-brand-600 px-5 py-3 text-sm font-bold text-brand-700 transition hover:bg-cyan-50">
          {t('addToCart')}
        </button>
        <button type="button" onClick={() => addToCart(true)} className="w-full rounded-full bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-soft transition hover:bg-brand-700">
          {t('checkout')}
        </button>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white p-3 shadow-soft md:hidden">
        <button type="button" onClick={() => addToCart(true)} className="w-full rounded-full bg-brand-600 px-5 py-4 text-sm font-black text-white">
          {t('bookNow')} · {formatMoney(totalCents, currency, locale)}
        </button>
      </div>
    </aside>
  );
}
