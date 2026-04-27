'use client';

import {useMemo, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {formatMoney} from '@/lib/money';

export type AvailabilitySlot = {
  id: string;
  date: string;
  seatsRemaining: number;
  priceCents: number;
};

type Props = {
  slots: AvailabilitySlot[];
  currency: string;
  locale: string;
  selectedDate?: string;
  onSelect?: (slot: AvailabilitySlot) => void;
  seatsLabel: string;
};

const WEEKDAY_KEYS = [0, 1, 2, 3, 4, 5, 6] as const;

function startOfMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function addMonths(date: Date, delta: number) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + delta, 1));
}

export function AvailabilityCalendar({slots, currency, locale, selectedDate, onSelect, seatsLabel}: Props) {
  const slotsByIso = useMemo(() => {
    const map = new Map<string, AvailabilitySlot>();
    for (const slot of slots) {
      const iso = slot.date.slice(0, 10);
      map.set(iso, slot);
    }
    return map;
  }, [slots]);

  const firstSlot = slots[0];
  const initialMonth = firstSlot ? startOfMonth(new Date(firstSlot.date)) : startOfMonth(new Date());
  const [cursor, setCursor] = useState(initialMonth);

  const monthLabel = new Intl.DateTimeFormat(locale, {month: 'long', year: 'numeric', timeZone: 'UTC'}).format(cursor);

  const monthStart = cursor;
  const daysInMonth = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 0)).getUTCDate();
  const leadingBlanks = monthStart.getUTCDay();
  const cells: Array<{iso: string; day: number} | null> = [];
  for (let i = 0; i < leadingBlanks; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    const dt = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), d));
    cells.push({iso: dt.toISOString().slice(0, 10), day: d});
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weekdayLabels = WEEKDAY_KEYS.map((k) => {
    const dt = new Date(Date.UTC(2024, 0, 7 + k));
    return new Intl.DateTimeFormat(locale, {weekday: 'short', timeZone: 'UTC'}).format(dt);
  });

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor((c) => addMonths(c, -1))}
          className="grid size-9 place-items-center rounded-full border border-slate-200 text-slate-700 transition hover:border-brand-600 hover:text-brand-700"
          aria-label="Previous month"
        >
          <ChevronLeft className="size-4" />
        </button>
        <p className="text-sm font-black uppercase tracking-wide text-slate-700">{monthLabel}</p>
        <button
          type="button"
          onClick={() => setCursor((c) => addMonths(c, 1))}
          className="grid size-9 place-items-center rounded-full border border-slate-200 text-slate-700 transition hover:border-brand-600 hover:text-brand-700"
          aria-label="Next month"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 text-center text-[11px] font-bold uppercase tracking-wide text-slate-400">
        {weekdayLabels.map((label, i) => (
          <span key={i}>{label}</span>
        ))}
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`b-${idx}`} className="aspect-square" />;
          }
          const slot = slotsByIso.get(cell.iso);
          const available = slot && slot.seatsRemaining > 0;
          const isSelected = selectedDate && selectedDate.startsWith(cell.iso);
          return (
            <button
              key={cell.iso}
              type="button"
              disabled={!available}
              onClick={() => slot && onSelect?.(slot)}
              className={`aspect-square rounded-xl text-sm font-bold transition ${
                isSelected
                  ? 'bg-brand-600 text-white shadow-soft'
                  : available
                    ? 'border border-slate-200 bg-white text-slate-800 hover:border-brand-600 hover:text-brand-700'
                    : 'cursor-not-allowed bg-slate-50 text-slate-300'
              }`}
              title={
                slot
                  ? `${slot.seatsRemaining} ${seatsLabel} · ${formatMoney(slot.priceCents, currency, locale)}`
                  : undefined
              }
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
