import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {calculateDiscount} from '@/lib/money';
import {couponSchema} from '@/lib/validators';

export async function POST(request: Request) {
  const payload = couponSchema.parse(await request.json());
  const coupon = await prisma.coupon.findUnique({where: {code: payload.code.toUpperCase()}});

  if (!coupon || !coupon.isActive || (coupon.expiresAt && coupon.expiresAt < new Date())) {
    return NextResponse.json({error: 'Invalid coupon'}, {status: 400});
  }

  if (coupon.maxRedemptions && coupon.redemptionCount >= coupon.maxRedemptions) {
    return NextResponse.json({error: 'Coupon limit reached'}, {status: 400});
  }

  const discountCents = calculateDiscount(payload.subtotalCents, coupon);

  return NextResponse.json({coupon: {code: coupon.code}, discountCents});
}
