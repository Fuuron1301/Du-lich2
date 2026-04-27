'use client';

import {useTransition} from 'react';
import {useTranslations} from 'next-intl';
import {X} from 'lucide-react';
import {usePathname, useRouter} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';

export type ToursSearch = {
  minPrice?: string;
  maxPrice?: string;
  duration?: string;
  destination?: string;
  cruiseType?: string;
  sort?: string;
  page?: string;
};

const DURATIONS = ['ONE_DAY', 'TWO_DAYS_ONE_NIGHT', 'THREE_DAYS_TWO_NIGHTS'] as const;
const TYPES = ['LUXURY', 'BUDGET', 'FAMILY'] as const;
const SORTS = ['popularity', 'price_asc', 'price_desc', 'rating'] as const;

const DURATION_LABELS: Record<(typeof DURATIONS)[number], 'oneDay' | 'twoDays' | 'threeDays'> = {
  ONE_DAY: 'oneDay',
  TWO_DAYS_ONE_NIGHT: 'twoDays',
  THREE_DAYS_TWO_NIGHTS: 'threeDays'
};

const TYPE_LABELS: Record<(typeof TYPES)[number], 'luxury' | 'budget' | 'family'> = {
  LUXURY: 'luxury',
  BUDGET: 'budget',
  FAMILY: 'family'
};

const SORT_LABELS: Record<(typeof SORTS)[number], 'popularity' | 'priceAsc' | 'priceDesc' | 'rating'> = {
  popularity: 'popularity',
  price_asc: 'priceAsc',
  price_desc: 'priceDesc',
  rating: 'rating'
};

export function TourFilters({search, destinations, locale}: {search: ToursSearch; destinations: string[]; locale: Locale}) {
  const t = useTranslations('tours');
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function buildHref(next: Partial<ToursSearch>) {
    const merged = {...search, ...next, page: undefined};
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(merged)) {
      if (value !== undefined && value !== '' && value !== null) {
        params.set(key, String(value));
      }
    }
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  function update(next: Partial<ToursSearch>) {
    startTransition(() => {
      router.replace(buildHref(next), {locale});
    });
  }

  const activeChips: Array<{key: keyof ToursSearch; label: string}> = [];
  if (search.duration) {
    activeChips.push({key: 'duration', label: t(DURATION_LABELS[search.duration as keyof typeof DURATION_LABELS] ?? 'oneDay')});
  }
  if (search.cruiseType) {
    activeChips.push({key: 'cruiseType', label: t(TYPE_LABELS[search.cruiseType as keyof typeof TYPE_LABELS] ?? 'luxury')});
  }
  if (search.destination) {
    activeChips.push({key: 'destination', label: search.destination});
  }
  if (search.minPrice) {
    activeChips.push({key: 'minPrice', label: `≥ $${search.minPrice}`});
  }
  if (search.maxPrice) {
    activeChips.push({key: 'maxPrice', label: `≤ $${search.maxPrice}`});
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    update({
      minPrice: (form.get('minPrice') as string) || undefined,
      maxPrice: (form.get('maxPrice') as string) || undefined
    });
  }

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-12">
        <label className="text-sm font-bold text-slate-700 md:col-span-2">
          {t('price')} (min)
          <input
            name="minPrice"
            type="number"
            min={0}
            defaultValue={search.minPrice ?? ''}
            className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-2.5"
            placeholder="0"
          />
        </label>
        <label className="text-sm font-bold text-slate-700 md:col-span-2">
          {t('price')} (max)
          <input
            name="maxPrice"
            type="number"
            min={0}
            defaultValue={search.maxPrice ?? ''}
            className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-2.5"
            placeholder="500"
          />
        </label>
        <label className="text-sm font-bold text-slate-700 md:col-span-3">
          {t('destination')}
          <select
            value={search.destination ?? ''}
            onChange={(event) => update({destination: event.target.value || undefined})}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5"
          >
            <option value="">{t('all')}</option>
            {destinations.map((destination) => (
              <option key={destination} value={destination}>
                {destination}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-bold text-slate-700 md:col-span-3">
          {t('sort')}
          <select
            value={search.sort ?? 'popularity'}
            onChange={(event) => update({sort: event.target.value})}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5"
          >
            {SORTS.map((option) => (
              <option key={option} value={option}>
                {t(SORT_LABELS[option])}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="rounded-2xl bg-slate-950 px-4 py-2.5 text-sm font-black text-white md:col-span-2 md:mt-7">
          {t('apply')}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="text-xs font-black uppercase tracking-wide text-slate-500">{t('duration')}</span>
        <button
          type="button"
          onClick={() => update({duration: undefined})}
          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
            !search.duration ? 'bg-brand-600 text-white' : 'border border-slate-200 text-slate-700 hover:border-brand-600'
          }`}
        >
          {t('all')}
        </button>
        {DURATIONS.map((duration) => (
          <button
            key={duration}
            type="button"
            onClick={() => update({duration})}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              search.duration === duration ? 'bg-brand-600 text-white' : 'border border-slate-200 text-slate-700 hover:border-brand-600'
            }`}
          >
            {t(DURATION_LABELS[duration])}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <span className="text-xs font-black uppercase tracking-wide text-slate-500">{t('type')}</span>
        <button
          type="button"
          onClick={() => update({cruiseType: undefined})}
          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
            !search.cruiseType ? 'bg-brand-600 text-white' : 'border border-slate-200 text-slate-700 hover:border-brand-600'
          }`}
        >
          {t('all')}
        </button>
        {TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => update({cruiseType: type})}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              search.cruiseType === type ? 'bg-brand-600 text-white' : 'border border-slate-200 text-slate-700 hover:border-brand-600'
            }`}
          >
            {t(TYPE_LABELS[type])}
          </button>
        ))}
      </div>

      {activeChips.length ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="text-xs font-black uppercase tracking-wide text-slate-500">{t('filters')}</span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => update({[chip.key]: undefined})}
              className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-brand-700 transition hover:bg-cyan-100"
            >
              {chip.label}
              <X className="size-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => router.replace(pathname, {locale})}
            className="ml-auto text-xs font-bold text-slate-500 underline"
          >
            {t('clear')}
          </button>
        </div>
      ) : null}
      {isPending ? <p className="mt-3 text-xs text-slate-400">…</p> : null}
    </div>
  );
}
