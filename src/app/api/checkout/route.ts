import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {createBookingCode} from '@/lib/booking-code';
import {calculateDiscount, formatMoney} from '@/lib/money';
import {bookingSchema} from '@/lib/validators';
import {getStripe} from '@/lib/stripe';
import {sendBookingConfirmation} from '@/lib/email';

export async function POST(request: Request) {
  const payload = bookingSchema.parse(await request.json());
  const tourIds = payload.items.map((item) => item.tourId);

  const tours = await prisma.tour.findMany({
    where: {id: {in: tourIds}, isPublished: true},
    include: {translations: true}
  });

  if (tours.length !== tourIds.length) {
    return NextResponse.json({error: 'One or more tours are unavailable'}, {status: 400});
  }

  const availability = await prisma.availability.findMany({
    where: {
      OR: payload.items.map((item) => ({tourId: item.tourId, date: new Date(item.travelDate)}))
    }
  });

  for (const item of payload.items) {
    const slot = availability.find((entry) => entry.tourId === item.tourId && entry.date.toISOString() === item.travelDate);
    if (!slot || slot.seatsRemaining < item.guests) {
      return NextResponse.json({error: 'Selected date no longer has enough seats'}, {status: 409});
    }
  }

  const lineItems = payload.items.map((item) => {
    const tour = tours.find((entry) => entry.id === item.tourId)!;
    const slot = availability.find((entry) => entry.tourId === item.tourId && entry.date.toISOString() === item.travelDate);
    const unitCents = slot?.priceCents ?? tour.basePriceCents;
    return {...item, unitCents, totalCents: unitCents * item.guests, tour};
  });

  const subtotalCents = lineItems.reduce((sum, item) => sum + item.totalCents, 0);
  const coupon = payload.couponCode
    ? await prisma.coupon.findFirst({where: {code: payload.couponCode.toUpperCase(), isActive: true}})
    : null;
  const discountCents = calculateDiscount(subtotalCents, coupon ?? undefined);
  const totalCents = subtotalCents - discountCents;

  const booking = await prisma.$transaction(async (tx) => {
    for (const item of payload.items) {
      await tx.availability.update({
        where: {tourId_date: {tourId: item.tourId, date: new Date(item.travelDate)}},
        data: {seatsRemaining: {decrement: item.guests}}
      });
    }

    if (coupon) {
      await tx.coupon.update({where: {id: coupon.id}, data: {redemptionCount: {increment: 1}}});
    }

    return tx.booking.create({
      data: {
        code: createBookingCode(),
        customerName: payload.customerName,
        customerEmail: payload.customerEmail,
        customerPhone: payload.customerPhone,
        subtotalCents,
        discountCents,
        totalCents,
        couponId: coupon?.id,
        items: {
          create: lineItems.map((item) => ({
            tourId: item.tourId,
            travelDate: new Date(item.travelDate),
            guests: item.guests,
            unitCents: item.unitCents,
            totalCents: item.totalCents
          }))
        }
      },
      include: {items: {include: {tour: {include: {translations: true}}}}}
    });
  });

  const stripe = getStripe();

  if (!stripe) {
    await sendBookingConfirmation({
      to: booking.customerEmail,
      bookingCode: booking.code,
      total: formatMoney(booking.totalCents, booking.currency, payload.locale)
    });

    return NextResponse.json({bookingId: booking.id, bookingCode: booking.code, checkoutUrl: `/${payload.locale}/success?booking=${booking.code}`});
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: booking.customerEmail,
    metadata: {bookingId: booking.id, bookingCode: booking.code},
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/${payload.locale}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/${payload.locale}/checkout?status=cancelled`,
    line_items: lineItems.map((item) => ({
      quantity: item.guests,
      price_data: {
        currency: booking.currency.toLowerCase(),
        unit_amount: item.unitCents,
        product_data: {
          name: item.tour.translations.find((translation) => translation.locale === payload.locale)?.title ?? item.tour.slug
        }
      }
    }))
  });

  await prisma.payment.create({
    data: {
      bookingId: booking.id,
      provider: 'STRIPE',
      status: 'PENDING',
      amountCents: totalCents,
      externalId: session.id,
      externalCheckoutUrl: session.url
    }
  });

  return NextResponse.json({bookingId: booking.id, bookingCode: booking.code, checkoutUrl: session.url});
}
