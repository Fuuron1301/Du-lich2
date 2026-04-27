'use client';

import {useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import {CreditCard, ShieldCheck} from 'lucide-react';
import {formatMoney} from '@/lib/money';
import type {Locale} from '@/i18n/routing';

type CartItem = {
  tourId: string;
  title: string;
  slug: string;
  travelDate: string;
  guests: number;
  unitCents: number;
  currency: string;
};

export function CheckoutClient({locale}: {locale: Locale}) {
  const t = useTranslations('checkout');
  const common = useTranslations('common');
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    return JSON.parse(window.localStorage.getItem('bayvoyage_cart') ?? '[]') as CartItem[];
  });
  const [couponCode, setCouponCode] = useState('');
  const [discountCents, setDiscountCents] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currency = cart[0]?.currency ?? 'USD';
  const subtotalCents = useMemo(() => cart.reduce((sum, item) => sum + item.unitCents * item.guests, 0), [cart]);
  const totalCents = Math.max(0, subtotalCents - discountCents);

  async function applyCoupon() {
    setError('');
    const response = await fetch('/api/coupons', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({code: couponCode, subtotalCents})
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? 'Coupon failed');
      return;
    }
    setDiscountCents(data.discountCents);
  }

  async function submitCheckout() {
    setLoading(true);
    setError('');

    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        customerName,
        customerEmail,
        customerPhone,
        couponCode: couponCode || undefined,
        locale,
        items: cart.map((item) => ({tourId: item.tourId, travelDate: item.travelDate, guests: item.guests}))
      })
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error ?? 'Checkout failed');
      return;
    }

    window.localStorage.removeItem('bayvoyage_cart');
    setCart([]);
    window.location.href = data.checkoutUrl;
  }

  if (cart.length === 0) {
    return <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">{t('empty')}</div>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
      <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-8">
        <h2 className="text-2xl font-black text-slate-950">{t('traveler')}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold text-slate-700 sm:col-span-2">{t('name')}<input value={customerName} onChange={(event) => setCustomerName(event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3" /></label>
          <label className="block text-sm font-bold text-slate-700">{t('email')}<input type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3" /></label>
          <label className="block text-sm font-bold text-slate-700">{t('phone')}<input value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3" /></label>
        </div>
        <div className="mt-8 rounded-3xl bg-slate-50 p-5">
          <h3 className="font-black text-slate-950">{t('coupon')}</h3>
          <div className="mt-3 flex gap-3">
            <input value={couponCode} onChange={(event) => setCouponCode(event.target.value)} className="min-w-0 flex-1 rounded-2xl border border-slate-200 px-4 py-3 uppercase" placeholder="BAYWELCOME" />
            <button type="button" onClick={applyCoupon} className="rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">{t('apply')}</button>
          </div>
        </div>
        {error ? <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p> : null}
      </section>
      <aside className="rounded-3xl bg-white p-5 shadow-soft sm:p-8">
        <div className="flex items-center gap-3"><ShieldCheck className="size-6 text-brand-600" /><h2 className="text-2xl font-black text-slate-950">{t('summary')}</h2></div>
        <div className="mt-6 space-y-4">
          {cart.map((item) => (
            <div key={`${item.tourId}-${item.travelDate}`} className="rounded-2xl border border-slate-200 p-4">
              <p className="font-bold text-slate-950">{item.title}</p>
              <p className="mt-1 text-sm text-slate-500">{new Intl.DateTimeFormat(locale, {dateStyle: 'medium'}).format(new Date(item.travelDate))} · {item.guests}</p>
              <p className="mt-2 font-black text-brand-700">{formatMoney(item.unitCents * item.guests, item.currency, locale)}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-3 border-t border-slate-200 pt-6 text-sm font-semibold text-slate-700">
          <div className="flex justify-between"><span>{t('subtotal')}</span><span>{formatMoney(subtotalCents, currency, locale)}</span></div>
          <div className="flex justify-between"><span>{t('discount')}</span><span>-{formatMoney(discountCents, currency, locale)}</span></div>
          <div className="flex justify-between text-xl font-black text-slate-950"><span>{t('total')}</span><span>{formatMoney(totalCents, currency, locale)}</span></div>
        </div>
        <button disabled={loading} type="button" onClick={submitCheckout} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-4 text-sm font-black text-white shadow-soft transition hover:bg-brand-700 disabled:opacity-60">
          <CreditCard className="size-5" /> {loading ? common('loading') : t('payStripe')}
        </button>
        <p className="mt-3 text-center text-xs text-slate-500">{common('securePayment')}</p>
      </aside>
    </div>
  );
}
