import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {formatMoney} from '@/lib/money';
import {sendBookingConfirmation} from '@/lib/email';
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

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const bookingId = session.metadata?.bookingId;

    if (bookingId) {
      const booking = await prisma.booking.update({
        where: {id: bookingId},
        data: {
          status: 'CONFIRMED',
          payments: {updateMany: {where: {externalId: session.id}, data: {status: 'PAID'}}}
        }
      });

      await sendBookingConfirmation({
        to: booking.customerEmail,
        bookingCode: booking.code,
        total: formatMoney(booking.totalCents, booking.currency)
      });
    }
  }

  if (event.type === 'checkout.session.expired') {
    const session = event.data.object;
    const bookingId = session.metadata?.bookingId;

    if (bookingId) {
      await prisma.booking.update({
        where: {id: bookingId},
        data: {
          status: 'FAILED',
          payments: {updateMany: {where: {externalId: session.id}, data: {status: 'FAILED'}}}
        }
      });
    }
  }

  return NextResponse.json({received: true});
}
