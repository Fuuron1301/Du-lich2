export function formatMoney(cents: number, currency = 'USD', locale = 'en') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(cents / 100);
}

export function calculateDiscount(subtotalCents: number, coupon?: {percentOff?: number | null; amountOffCents?: number | null}) {
  if (!coupon) {
    return 0;
  }

  const percentDiscount = coupon.percentOff ? Math.round((subtotalCents * coupon.percentOff) / 100) : 0;
  const amountDiscount = coupon.amountOffCents ?? 0;

  return Math.min(subtotalCents, Math.max(percentDiscount, amountDiscount));
}
