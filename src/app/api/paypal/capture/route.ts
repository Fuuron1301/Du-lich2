import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {paypalCaptureSchema} from '@/lib/validators';
import {capturePaypalOrder, isPaypalConfigured} from '@/lib/paypal';
import {sendAdminBookingNotification, sendBookingConfirmation} from '@/lib/email';

export async function POST(request: Request) {
  const payload = paypalCaptureSchema.parse(await request.json());
  const booking = await prisma.booking.findUnique({
    where: {code: payload.bookingCode},
    include: {items: {include: {tour: {include: {translations: true}}}}, payments: true}
  });
  if (!booking) {
    return NextResponse.json({error: 'Booking not found'}, {status: 404});
  }

  if (booking.status === 'CONFIRMED') {
    return NextResponse.json({status: 'ALREADY_CONFIRMED', bookingCode: booking.code});
  }

  if (!isPaypalConfigured()) {
    await prisma.$transaction([
      prisma.booking.update({where: {id: booking.id}, data: {status: 'CONFIRMED'}}),
      prisma.payment.updateMany({where: {bookingId: booking.id, provider: 'PAYPAL'}, data: {status: 'PAID'}})
    ]);
  } else {
    const result = await capturePaypalOrder(payload.orderId);
    if (result.status !== 'COMPLETED') {
      return NextResponse.json({error: `PayPal capture status ${result.status}`}, {status: 400});
    }
    await prisma.$transaction([
      prisma.booking.update({where: {id: booking.id}, data: {status: 'CONFIRMED'}}),
      prisma.payment.updateMany({
        where: {bookingId: booking.id, externalId: payload.orderId},
        data: {status: 'PAID'}
      })
    ]);
  }

  const items = booking.items.map((item) => ({
    title: item.tour.translations[0]?.title ?? item.tour.slug,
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
      items,
      manageUrl: `${appUrl}/en/bookings/${booking.code}`
    }),
    sendAdminBookingNotification({
      to: booking.customerEmail,
      bookingCode: booking.code,
      customerName: booking.customerName,
      totalCents: booking.totalCents,
      currency: booking.currency,
      items
    })
  ]);

  return NextResponse.json({status: 'CONFIRMED', bookingCode: booking.code});
}
