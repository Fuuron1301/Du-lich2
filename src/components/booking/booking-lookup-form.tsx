'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {useRouter} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';

export function BookingLookupForm({locale}: {locale: Locale}) {
  const t = useTranslations('bookingLookup');
  const router = useRouter();
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError('');
    setLoading(true);
    const response = await fetch(`/api/bookings/${encodeURIComponent(code.trim())}?email=${encodeURIComponent(email.trim())}`, {
      cache: 'no-store'
    });
    setLoading(false);
    if (!response.ok) {
      setError(t('notFound'));
      return;
    }
    router.push(`/bookings/${code.trim()}?email=${encodeURIComponent(email.trim())}`, {locale});
  }

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm">
      <label className="block text-sm font-bold text-slate-700">
        {t('code')}
        <input
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 uppercase"
          placeholder="BV-XXXXXX"
        />
      </label>
      <label className="mt-4 block text-sm font-bold text-slate-700">
        {t('email')}
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
        />
      </label>
      {error ? <p className="mt-3 text-sm font-semibold text-red-700">{error}</p> : null}
      <button
        type="button"
        onClick={submit}
        disabled={loading || !code.trim() || !email.trim()}
        className="mt-6 w-full rounded-full bg-brand-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
      >
        {loading ? '…' : t('lookup')}
      </button>
    </div>
  );
}
