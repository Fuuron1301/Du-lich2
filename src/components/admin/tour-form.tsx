'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {useRouter} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';

const LOCALES = ['en', 'vi', 'de', 'zh'] as const;
const DURATIONS = ['ONE_DAY', 'TWO_DAYS_ONE_NIGHT', 'THREE_DAYS_TWO_NIGHTS'] as const;
const CRUISE_TYPES = ['LUXURY', 'BUDGET', 'FAMILY'] as const;

type Translation = {
  locale: string;
  title: string;
  summary: string;
  description: string;
  metaTitle: string;
  metaDesc: string;
};

type TourFormValue = {
  slug: string;
  destination: string;
  duration: (typeof DURATIONS)[number];
  cruiseType: (typeof CRUISE_TYPES)[number];
  basePriceCents: number;
  isPublished: boolean;
  translations: Translation[];
};

const EMPTY_TRANSLATION: Omit<Translation, 'locale'> = {
  title: '',
  summary: '',
  description: '',
  metaTitle: '',
  metaDesc: ''
};

const DEFAULT_VALUE: TourFormValue = {
  slug: '',
  destination: '',
  duration: 'TWO_DAYS_ONE_NIGHT',
  cruiseType: 'LUXURY',
  basePriceCents: 18900,
  isPublished: true,
  translations: LOCALES.map((locale) => ({locale, ...EMPTY_TRANSLATION}))
};

export function TourForm({
  locale,
  mode,
  tourId,
  initial
}: {
  locale: Locale;
  mode: 'create' | 'edit';
  tourId?: string;
  initial?: TourFormValue;
}) {
  const t = useTranslations('admin');
  const router = useRouter();
  const [value, setValue] = useState<TourFormValue>(() => {
    if (!initial) return DEFAULT_VALUE;
    const byLocale = new Map(initial.translations.map((tt) => [tt.locale, tt]));
    return {
      ...initial,
      translations: LOCALES.map((loc) => byLocale.get(loc) ?? {locale: loc, ...EMPTY_TRANSLATION})
    };
  });
  const [activeLocale, setActiveLocale] = useState<string>(LOCALES[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function patchTranslation(loc: string, patch: Partial<Translation>) {
    setValue((prev) => ({
      ...prev,
      translations: prev.translations.map((tt) => (tt.locale === loc ? {...tt, ...patch} : tt))
    }));
  }

  async function submit() {
    setError('');
    setSubmitting(true);
    const url = mode === 'create' ? '/api/admin/tours' : `/api/admin/tours/${tourId}`;
    const method = mode === 'create' ? 'POST' : 'PATCH';
    const response = await fetch(url, {
      method,
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(value)
    });
    setSubmitting(false);
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error?.message ?? data.error ?? 'Failed to save');
      return;
    }
    router.push('/admin/tours', {locale});
    router.refresh();
  }

  async function softDelete() {
    if (!tourId) return;
    if (!window.confirm(t('confirmDisable'))) return;
    setSubmitting(true);
    await fetch(`/api/admin/tours/${tourId}`, {method: 'DELETE'});
    setSubmitting(false);
    router.push('/admin/tours', {locale});
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-black text-slate-950">{t('basics')}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label={t('slug')}>
            <input
              value={value.slug}
              onChange={(event) => setValue((prev) => ({...prev, slug: event.target.value}))}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3"
            />
          </Field>
          <Field label={t('destination')}>
            <input
              value={value.destination}
              onChange={(event) => setValue((prev) => ({...prev, destination: event.target.value}))}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3"
            />
          </Field>
          <Field label={t('duration')}>
            <select
              value={value.duration}
              onChange={(event) => setValue((prev) => ({...prev, duration: event.target.value as typeof DURATIONS[number]}))}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3"
            >
              {DURATIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </Field>
          <Field label={t('cruiseType')}>
            <select
              value={value.cruiseType}
              onChange={(event) => setValue((prev) => ({...prev, cruiseType: event.target.value as typeof CRUISE_TYPES[number]}))}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3"
            >
              {CRUISE_TYPES.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </Field>
          <Field label={t('basePriceCents')}>
            <input
              type="number"
              min={0}
              value={value.basePriceCents}
              onChange={(event) => setValue((prev) => ({...prev, basePriceCents: Number(event.target.value)}))}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3"
            />
          </Field>
          <Field label={t('published')}>
            <label className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700">
              <input
                type="checkbox"
                checked={value.isPublished}
                onChange={(event) => setValue((prev) => ({...prev, isPublished: event.target.checked}))}
              />
              {value.isPublished ? t('published') : t('hidden')}
            </label>
          </Field>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-black text-slate-950">{t('translations')}</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {LOCALES.map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => setActiveLocale(loc)}
              className={`rounded-full px-4 py-2 text-sm font-bold uppercase ${activeLocale === loc ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700'}`}
            >
              {loc}
            </button>
          ))}
        </div>
        {LOCALES.map((loc) => {
          if (loc !== activeLocale) return null;
          const tt = value.translations.find((entry) => entry.locale === loc)!;
          return (
            <div key={loc} className="mt-5 grid gap-4">
              <Field label={t('form.title')}>
                <input value={tt.title} onChange={(event) => patchTranslation(loc, {title: event.target.value})} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
              </Field>
              <Field label={t('form.summary')}>
                <textarea rows={2} value={tt.summary} onChange={(event) => patchTranslation(loc, {summary: event.target.value})} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
              </Field>
              <Field label={t('form.description')}>
                <textarea rows={5} value={tt.description} onChange={(event) => patchTranslation(loc, {description: event.target.value})} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
              </Field>
              <Field label={t('form.metaTitle')}>
                <input value={tt.metaTitle} onChange={(event) => patchTranslation(loc, {metaTitle: event.target.value})} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
              </Field>
              <Field label={t('form.metaDesc')}>
                <input value={tt.metaDesc} onChange={(event) => patchTranslation(loc, {metaDesc: event.target.value})} className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
              </Field>
            </div>
          );
        })}
      </section>

      {error ? <p className="rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p> : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={submitting}
          onClick={submit}
          className="rounded-full bg-brand-600 px-6 py-3 text-sm font-black text-white disabled:opacity-50"
        >
          {submitting ? '…' : mode === 'create' ? t('createTour') : t('save')}
        </button>
        {mode === 'edit' ? (
          <button
            type="button"
            disabled={submitting}
            onClick={softDelete}
            className="rounded-full border border-red-200 bg-white px-6 py-3 text-sm font-bold text-red-700 disabled:opacity-50"
          >
            {t('disable')}
          </button>
        ) : null}
      </div>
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
