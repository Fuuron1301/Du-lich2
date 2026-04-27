'use client';

import {useMemo, useState} from 'react';
import {useRouter} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {formatMoney} from '@/lib/money';
import type {Locale} from '@/i18n/routing';

type AvailabilitySlot = {
  id: string;
  date: string;
  seatsTotal: number;
  seatsRemaining: number;
  priceCents: number | null;
};

type TourSummary = {
  id: string;
  slug: string;
  title: string;
  basePriceCents: number;
  currency: string;
  availability: AvailabilitySlot[];
};

export function AvailabilityEditor({locale, tours}: {locale: Locale; tours: TourSummary[]}) {
  const t = useTranslations('admin');
  const router = useRouter();
  const [selectedTourId, setSelectedTourId] = useState(tours[0]?.id ?? '');
  const [date, setDate] = useState('');
  const [seatsTotal, setSeatsTotal] = useState(20);
  const [seatsRemaining, setSeatsRemaining] = useState(20);
  const [priceCents, setPriceCents] = useState<number | ''>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectedTour = useMemo(() => tours.find((tour) => tour.id === selectedTourId), [tours, selectedTourId]);

  async function save() {
    setError('');
    if (!selectedTour || !date) return;
    setSubmitting(true);
    const response = await fetch('/api/admin/availability', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        tourId: selectedTour.id,
        date: new Date(date).toISOString(),
        seatsTotal,
        seatsRemaining,
        priceCents: typeof priceCents === 'number' ? priceCents : undefined
      })
    });
    setSubmitting(false);
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error?.message ?? data.error ?? 'Failed to save');
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <aside className="space-y-2">
        {tours.map((tour) => (
          <button
            key={tour.id}
            type="button"
            onClick={() => setSelectedTourId(tour.id)}
            className={`block w-full rounded-2xl px-4 py-3 text-left text-sm font-bold ${
              tour.id === selectedTourId ? 'bg-brand-600 text-white' : 'bg-white text-slate-700 shadow-sm'
            }`}
          >
            {tour.title}
            <span className={`mt-1 block text-xs ${tour.id === selectedTourId ? 'text-white/80' : 'text-slate-500'}`}>
              {tour.availability.length} {t('slots')} · {formatMoney(tour.basePriceCents, tour.currency, locale)}
            </span>
          </button>
        ))}
      </aside>
      <section className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">{t('addSlot')}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label={t('date')}>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3"
              />
            </Field>
            <Field label={t('seatsTotal')}>
              <input
                type="number"
                min={0}
                value={seatsTotal}
                onChange={(event) => {
                  const next = Math.max(0, Number(event.target.value));
                  setSeatsTotal(next);
                  if (seatsRemaining > next) setSeatsRemaining(next);
                }}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3"
              />
            </Field>
            <Field label={t('seatsRemaining')}>
              <input
                type="number"
                min={0}
                max={seatsTotal}
                value={seatsRemaining}
                onChange={(event) => setSeatsRemaining(Math.max(0, Math.min(seatsTotal, Number(event.target.value))))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3"
              />
            </Field>
            <Field label={t('priceOverride')}>
              <input
                type="number"
                min={0}
                value={priceCents}
                onChange={(event) => setPriceCents(event.target.value === '' ? '' : Number(event.target.value))}
                placeholder={String(selectedTour?.basePriceCents ?? 0)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3"
              />
            </Field>
          </div>
          {error ? <p className="mt-3 text-sm font-semibold text-red-700">{error}</p> : null}
          <button
            type="button"
            disabled={submitting || !date}
            onClick={save}
            className="mt-5 rounded-full bg-brand-600 px-6 py-3 text-sm font-black text-white disabled:opacity-50"
          >
            {submitting ? '…' : t('saveSlot')}
          </button>
        </div>

        <div className="overflow-x-auto rounded-3xl bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">{t('date')}</th>
                <th className="px-5 py-4">{t('seatsTotal')}</th>
                <th className="px-5 py-4">{t('seatsRemaining')}</th>
                <th className="px-5 py-4">{t('priceOverride')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {selectedTour?.availability.map((slot) => (
                <tr key={slot.id}>
                  <td className="px-5 py-4 font-bold text-slate-950">
                    {new Intl.DateTimeFormat(locale, {dateStyle: 'medium'}).format(new Date(slot.date))}
                  </td>
                  <td className="px-5 py-4 text-slate-700">{slot.seatsTotal}</td>
                  <td className="px-5 py-4 text-slate-700">{slot.seatsRemaining}</td>
                  <td className="px-5 py-4 text-slate-700">
                    {slot.priceCents ? formatMoney(slot.priceCents, selectedTour.currency, locale) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Field({label, children}: {label: string; children: React.ReactNode}) {
  return (
    <label className="block text-sm font-bold text-slate-700">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  );
}
