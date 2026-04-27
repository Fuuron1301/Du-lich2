'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {useRouter} from 'next/navigation';

export function BookingCancelButton({code, email}: {code: string; email: string}) {
  const t = useTranslations('bookingLookup');
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function cancel() {
    if (!window.confirm(t('confirmCancel'))) return;
    setLoading(true);
    setError('');
    const response = await fetch(`/api/bookings/${encodeURIComponent(code)}/cancel`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email})
    });
    setLoading(false);
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error ?? 'Cancel failed');
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={cancel}
        disabled={loading}
        className="rounded-full border border-red-300 bg-white px-5 py-3 text-sm font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
      >
        {loading ? '…' : t('cancelButton')}
      </button>
      {error ? <p className="mt-3 text-sm font-semibold text-red-700">{error}</p> : null}
    </div>
  );
}
