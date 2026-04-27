'use client';

import {useEffect, useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import {ArrowLeft, ArrowRight, Check, CreditCard, ShieldCheck, Trash2, Wallet} from 'lucide-react';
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

type CouponState = {code: string; discountCents: number} | null;

const STEP_KEYS = ['cart', 'traveler', 'payment'] as const;
type StepKey = (typeof STEP_KEYS)[number];

export function CheckoutClient({locale}: {locale: Locale}) {
  const t = useTranslations('checkout');
  const common = useTranslations('common');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState<StepKey>('cart');
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState<CouponState>(null);
  const [couponError, setCouponError] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'STRIPE' | 'PAYPAL'>('STRIPE');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const stored = window.localStorage.getItem('bayvoyage_cart');
    if (stored) {
      try {
        setCart(JSON.parse(stored) as CartItem[]);
      } catch {
        setCart([]);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem('bayvoyage_cart', JSON.stringify(cart));
    }
  }, [cart, hydrated]);

  const currency = cart[0]?.currency ?? 'USD';
  const subtotalCents = useMemo(() => cart.reduce((sum, item) => sum + item.unitCents * item.guests, 0), [cart]);
  const discountCents = coupon?.discountCents ?? 0;
  const totalCents = Math.max(0, subtotalCents - discountCents);

  function removeItem(tourId: string, travelDate: string) {
    setCart((prev) => prev.filter((entry) => !(entry.tourId === tourId && entry.travelDate === travelDate)));
  }

  function updateGuests(tourId: string, travelDate: string, guests: number) {
    if (guests < 1) return;
    setCart((prev) =>
      prev.map((entry) => (entry.tourId === tourId && entry.travelDate === travelDate ? {...entry, guests} : entry))
    );
  }

  async function applyCoupon() {
    setCouponError('');
    if (!couponCode.trim()) return;
    const response = await fetch('/api/coupons', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({code: couponCode.trim(), subtotalCents})
    });
    const data = await response.json();
    if (!response.ok) {
      setCoupon(null);
      setCouponError(data.error ?? 'Invalid coupon');
      return;
    }
    setCoupon({code: data.coupon.code, discountCents: data.discountCents});
  }

  async function submit() {
    setSubmitting(true);
    setSubmitError('');
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        customerName,
        customerEmail,
        customerPhone,
        couponCode: coupon?.code,
        locale,
        paymentMethod,
        items: cart.map((item) => ({tourId: item.tourId, travelDate: item.travelDate, guests: item.guests}))
      })
    });
    const data = await response.json();
    setSubmitting(false);
    if (!response.ok) {
      setSubmitError(data.error ?? 'Checkout failed');
      return;
    }
    window.localStorage.removeItem('bayvoyage_cart');
    setCart([]);
    window.location.href = data.checkoutUrl;
  }

  if (!hydrated) {
    return <div className="rounded-3xl bg-white p-8 text-center text-slate-500">{common('loading')}…</div>;
  }

  if (cart.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
        {t('empty')}
      </div>
    );
  }

  const stepIndex = STEP_KEYS.indexOf(step);
  const canContinueFromCart = cart.length > 0;
  const canContinueFromTraveler = customerName.trim().length >= 2 && /\S+@\S+\.\S+/.test(customerEmail) && customerPhone.trim().length >= 6;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
      <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-8">
        <ol className="mb-8 grid grid-cols-3 gap-3 text-xs font-bold uppercase tracking-wide">
          {STEP_KEYS.map((key, index) => {
            const isActive = key === step;
            const isDone = index < stepIndex;
            return (
              <li
                key={key}
                className={`flex flex-col items-start gap-2 rounded-2xl border p-3 ${
                  isActive ? 'border-brand-600 bg-brand-50 text-brand-700' : isDone ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-50 text-slate-500'
                }`}
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-white text-brand-700">
                  {isDone ? <Check className="size-4" /> : index + 1}
                </span>
                <span>{t(`step_${key}`)}</span>
              </li>
            );
          })}
        </ol>

        {step === 'cart' ? (
          <div className="space-y-4">
            <h2 className="text-2xl font-black text-slate-950">{t('reviewCart')}</h2>
            {cart.map((item) => (
              <div key={`${item.tourId}-${item.travelDate}`} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-950">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {new Intl.DateTimeFormat(locale, {dateStyle: 'medium'}).format(new Date(item.travelDate))}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.tourId, item.travelDate)}
                    className="inline-flex size-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-red-600"
                    aria-label={t('remove')}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <label className="mt-4 flex items-center justify-between gap-3 text-sm font-bold text-slate-700">
                  <span>{t('guestsLabel')}</span>
                  <input
                    type="number"
                    min={1}
                    value={item.guests}
                    onChange={(event) => updateGuests(item.tourId, item.travelDate, Math.max(1, Number(event.target.value) || 1))}
                    className="w-24 rounded-2xl border border-slate-200 px-3 py-2 text-right"
                  />
                </label>
                <p className="mt-3 text-right font-black text-brand-700">
                  {formatMoney(item.unitCents * item.guests, item.currency, locale)}
                </p>
              </div>
            ))}
          </div>
        ) : null}

        {step === 'traveler' ? (
          <div>
            <h2 className="text-2xl font-black text-slate-950">{t('traveler')}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-bold text-slate-700 sm:col-span-2">
                {t('name')}
                <input
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
                />
              </label>
              <label className="block text-sm font-bold text-slate-700">
                {t('email')}
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(event) => setCustomerEmail(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
                />
              </label>
              <label className="block text-sm font-bold text-slate-700">
                {t('phone')}
                <input
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
                />
              </label>
            </div>
            <div className="mt-8 rounded-3xl bg-slate-50 p-5">
              <h3 className="font-black text-slate-950">{t('coupon')}</h3>
              <div className="mt-3 flex gap-3">
                <input
                  value={couponCode}
                  onChange={(event) => setCouponCode(event.target.value)}
                  className="min-w-0 flex-1 rounded-2xl border border-slate-200 px-4 py-3 uppercase"
                  placeholder="BAYWELCOME"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white"
                >
                  {t('apply')}
                </button>
              </div>
              {coupon ? (
                <p className="mt-3 text-sm font-semibold text-emerald-700">
                  {coupon.code} · -{formatMoney(coupon.discountCents, currency, locale)}
                </p>
              ) : null}
              {couponError ? <p className="mt-3 text-sm font-semibold text-red-700">{couponError}</p> : null}
            </div>
          </div>
        ) : null}

        {step === 'payment' ? (
          <div>
            <h2 className="text-2xl font-black text-slate-950">{t('payment')}</h2>
            <p className="mt-2 text-sm text-slate-500">{t('paymentSubtitle')}</p>
            <fieldset className="mt-6 grid gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${
                  paymentMethod === 'STRIPE' ? 'border-brand-600 bg-brand-50' : 'border-slate-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="STRIPE"
                  checked={paymentMethod === 'STRIPE'}
                  onChange={() => setPaymentMethod('STRIPE')}
                  className="mt-1"
                />
                <span>
                  <span className="flex items-center gap-2 font-bold text-slate-950">
                    <CreditCard className="size-4" /> {t('payStripe')}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">{t('payStripeHint')}</span>
                </span>
              </label>
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${
                  paymentMethod === 'PAYPAL' ? 'border-brand-600 bg-brand-50' : 'border-slate-200 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="PAYPAL"
                  checked={paymentMethod === 'PAYPAL'}
                  onChange={() => setPaymentMethod('PAYPAL')}
                  className="mt-1"
                />
                <span>
                  <span className="flex items-center gap-2 font-bold text-slate-950">
                    <Wallet className="size-4" /> {t('payPaypal')}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">{t('payPaypalHint')}</span>
                </span>
              </label>
            </fieldset>
            {submitError ? (
              <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">{submitError}</p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep(STEP_KEYS[Math.max(0, stepIndex - 1)])}
            disabled={stepIndex === 0}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 disabled:opacity-40"
          >
            <ArrowLeft className="size-4" /> {t('back')}
          </button>
          {step !== 'payment' ? (
            <button
              type="button"
              onClick={() => setStep(STEP_KEYS[stepIndex + 1])}
              disabled={(step === 'cart' && !canContinueFromCart) || (step === 'traveler' && !canContinueFromTraveler)}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-soft disabled:opacity-50"
            >
              {t('continue')} <ArrowRight className="size-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={submitting || !canContinueFromTraveler}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-sm font-black text-white shadow-soft disabled:opacity-50"
            >
              <CreditCard className="size-4" /> {submitting ? common('loading') : t('placeOrder')}
            </button>
          )}
        </div>
      </section>

      <aside className="rounded-3xl bg-white p-5 shadow-soft sm:p-8">
        <div className="flex items-center gap-3">
          <ShieldCheck className="size-6 text-brand-600" />
          <h2 className="text-2xl font-black text-slate-950">{t('summary')}</h2>
        </div>
        <div className="mt-6 space-y-3 border-t border-slate-200 pt-6 text-sm font-semibold text-slate-700">
          <div className="flex justify-between">
            <span>{t('subtotal')}</span>
            <span>{formatMoney(subtotalCents, currency, locale)}</span>
          </div>
          {discountCents > 0 ? (
            <div className="flex justify-between text-emerald-700">
              <span>{t('discount')}</span>
              <span>-{formatMoney(discountCents, currency, locale)}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-xl font-black text-slate-950">
            <span>{t('total')}</span>
            <span>{formatMoney(totalCents, currency, locale)}</span>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-slate-500">{common('securePayment')}</p>
      </aside>
    </div>
  );
}
