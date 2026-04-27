import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {createBookingCode} from '@/lib/booking-code';
import {calculateDiscount} from '@/lib/money';
import {bookingSchema} from '@/lib/validators';
import {getStripe} from '@/lib/stripe';
import {createPaypalOrder, isPaypalConfigured} from '@/lib/paypal';
import {sendAdminBookingNotification, sendBookingConfirmation} from '@/lib/email';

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
    const title = tour.translations.find((tt) => tt.locale === payload.locale)?.title ?? tour.translations[0]?.title ?? tour.slug;
    return {
      ...item,
      unitCents,
      totalCents: unitCents * item.guests,
      tour,
      title
    };
  });

  const subtotalCents = lineItems.reduce((sum, item) => sum + item.totalCents, 0);
  const coupon = payload.couponCode
    ? await prisma.coupon.findFirst({where: {code: payload.couponCode.toUpperCase(), isActive: true}})
    : null;
  const discountCents = calculateDiscount(subtotalCents, coupon ?? undefined);
  const totalCents = subtotalCents - discountCents;
  const currency = lineItems[0]?.tour.currency ?? 'USD';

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
        currency,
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

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
  const successUrl = `${appUrl}/${payload.locale}/success?booking=${booking.code}`;
  const cancelUrl = `${appUrl}/${payload.locale}/checkout?status=cancelled&booking=${booking.code}`;

  if (payload.paymentMethod === 'PAYPAL') {
    if (!isPaypalConfigured()) {
      const order = await fakeApprove(booking, lineItems, payload.locale, successUrl);
      return NextResponse.json({
        bookingId: booking.id,
        bookingCode: booking.code,
        provider: 'PAYPAL',
        checkoutUrl: order.approveUrl,
        orderId: order.orderId
      });
    }

    const order = await createPaypalOrder({
      amountCents: totalCents,
      currency,
      bookingCode: booking.code,
      returnUrl: `${appUrl}/${payload.locale}/checkout/paypal-return?bookingCode=${booking.code}`,
      cancelUrl
    });

    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        provider: 'PAYPAL',
        status: 'PENDING',
        amountCents: totalCents,
        externalId: order.orderId,
        externalCheckoutUrl: order.approveUrl
      }
    });

    return NextResponse.json({
      bookingId: booking.id,
      bookingCode: booking.code,
      provider: 'PAYPAL',
      checkoutUrl: order.approveUrl,
      orderId: order.orderId
    });
  }

  const stripe = getStripe();

  if (!stripe) {
    await prisma.booking.update({where: {id: booking.id}, data: {status: 'CONFIRMED'}});
    const items = booking.items.map((item) => ({
      title: item.tour.translations.find((tt) => tt.locale === payload.locale)?.title ?? item.tour.slug,
      travelDate: item.travelDate,
      guests: item.guests,
      totalCents: item.totalCents
    }));
    await Promise.all([
      sendBookingConfirmation({
        to: booking.customerEmail,
        bookingCode: booking.code,
        customerName: booking.customerName,
        totalCents: booking.totalCents,
        currency: booking.currency,
        locale: payload.locale,
        items,
        manageUrl: `${appUrl}/${payload.locale}/bookings/${booking.code}`
      }),
      sendAdminBookingNotification({
        to: booking.customerEmail,
        bookingCode: booking.code,
        customerName: booking.customerName,
        totalCents: booking.totalCents,
        currency: booking.currency,
        locale: payload.locale,
        items
      })
    ]);
    return NextResponse.json({bookingId: booking.id, bookingCode: booking.code, provider: 'MANUAL', checkoutUrl: successUrl});
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: booking.customerEmail,
    metadata: {bookingId: booking.id, bookingCode: booking.code, locale: payload.locale},
    success_url: successUrl,
    cancel_url: cancelUrl,
    line_items: lineItems.map((item) => ({
      quantity: item.guests,
      price_data: {
        currency: currency.toLowerCase(),
        unit_amount: item.unitCents,
        product_data: {name: item.title}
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

  return NextResponse.json({bookingId: booking.id, bookingCode: booking.code, provider: 'STRIPE', checkoutUrl: session.url});
}

async function fakeApprove(
  booking: {id: string; code: string},
  _lineItems: unknown,
  _locale: string,
  successUrl: string
) {
  await prisma.payment.create({
    data: {
      bookingId: booking.id,
      provider: 'PAYPAL',
      status: 'PENDING',
      amountCents: 0,
      externalId: `MOCK-${booking.code}`,
      externalCheckoutUrl: successUrl
    }
  });
  return {orderId: `MOCK-${booking.code}`, approveUrl: successUrl};
}
