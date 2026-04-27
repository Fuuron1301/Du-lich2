import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {sendAdminBookingNotification, sendBookingConfirmation} from '@/lib/email';
import {getStripe} from '@/lib/stripe';

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !secret) {
    return NextResponse.json({error: 'Stripe webhook is not configured'}, {status: 400});
  }

  const signature = request.headers.get('stripe-signature');
  const body = await request.text();

  if (!signature) {
    return NextResponse.json({error: 'Missing signature'}, {status: 400});
  }

  const event = stripe.webhooks.constructEvent(body, signature, secret);

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object as {id: string; metadata?: {bookingId?: string; locale?: string}};
    const bookingId = session.metadata?.bookingId;
    if (!bookingId) {
      return NextResponse.json({received: true, ignored: 'missing bookingId'});
    }

    const existing = await prisma.booking.findUnique({
      where: {id: bookingId},
      include: {items: {include: {tour: {include: {translations: true}}}}, payments: true}
    });
    if (!existing) {
      return NextResponse.json({received: true, ignored: 'booking not found'});
    }
    if (existing.status === 'CONFIRMED') {
      return NextResponse.json({received: true, idempotent: true});
    }

    const booking = await prisma.booking.update({
      where: {id: bookingId},
      data: {
        status: 'CONFIRMED',
        payments: {updateMany: {where: {externalId: session.id}, data: {status: 'PAID'}}}
      },
      include: {items: {include: {tour: {include: {translations: true}}}}}
    });

    const locale = session.metadata?.locale ?? 'en';
    const items = booking.items.map((item) => ({
      title: item.tour.translations.find((tt) => tt.locale === locale)?.title ?? item.tour.slug,
      travelDate: item.travelDate,
      guests: item.guests,
      totalCents: item.totalCents
    }));

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
    await Promise.all([
      sendBookingConfirmation({
        to: booking.customerEmail,
        bookingCode: booking.code,
        customerName: booking.customerName,
        totalCents: booking.totalCents,
        currency: booking.currency,
        locale,
        items,
        manageUrl: `${appUrl}/${locale}/bookings/${booking.code}`
      }),
      sendAdminBookingNotification({
        to: booking.customerEmail,
        bookingCode: booking.code,
        customerName: booking.customerName,
        totalCents: booking.totalCents,
        currency: booking.currency,
        locale,
        items
      })
    ]);
  }

  if (event.type === 'checkout.session.expired' || event.type === 'payment_intent.payment_failed') {
    const session = event.data.object as {id?: string; metadata?: {bookingId?: string}};
    const bookingId = session.metadata?.bookingId;

    if (bookingId) {
      await prisma.booking.update({
        where: {id: bookingId},
        data: {
          status: 'FAILED',
          payments: session.id
            ? {updateMany: {where: {externalId: session.id}, data: {status: 'FAILED'}}}
            : undefined
        }
      });
    }
  }

  return NextResponse.json({received: true});
}
