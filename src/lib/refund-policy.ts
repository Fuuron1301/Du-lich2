export type RefundTier = {
  minDaysToDeparture: number;
  refundPercent: number;
  label: string;
};

export const REFUND_TIERS: RefundTier[] = [
  {minDaysToDeparture: 7, refundPercent: 100, label: 'fullRefund'},
  {minDaysToDeparture: 3, refundPercent: 50, label: 'partialRefund'},
  {minDaysToDeparture: 0, refundPercent: 0, label: 'noRefund'}
];

export function daysUntil(departure: Date, now: Date = new Date()): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  const departureUtc = Date.UTC(departure.getUTCFullYear(), departure.getUTCMonth(), departure.getUTCDate());
  const nowUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.floor((departureUtc - nowUtc) / msPerDay);
}

export function refundTierFor(departure: Date, now: Date = new Date()): RefundTier {
  const days = daysUntil(departure, now);
  return REFUND_TIERS.find((tier) => days >= tier.minDaysToDeparture) ?? REFUND_TIERS[REFUND_TIERS.length - 1];
}

export function calculateRefundCents(totalCents: number, departure: Date, now: Date = new Date()): number {
  const tier = refundTierFor(departure, now);
  return Math.floor((totalCents * tier.refundPercent) / 100);
}
