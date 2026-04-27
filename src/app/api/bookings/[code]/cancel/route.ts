import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {cancelBookingSchema} from '@/lib/validators';
import {calculateRefundCents, refundTierFor} from '@/lib/refund-policy';
import {sendBookingCancellation} from '@/lib/email';

export async function POST(request: Request, {params}: {params: {code: string}}) {
  const body = await request.json();
  const payload = cancelBookingSchema.parse({...body, code: params.code});

  const booking = await prisma.booking.findUnique({
    where: {code: payload.code},
    include: {items: {include: {tour: {include: {translations: true}}}}}
  });
  if (!booking || booking.customerEmail.toLowerCase() !== payload.email.toLowerCase()) {
    return NextResponse.json({error: 'Booking not found'}, {status: 404});
  }
  if (booking.status === 'CANCELLED') {
    return NextResponse.json({status: 'ALREADY_CANCELLED', refundCents: 0});
  }

  const earliestDeparture = booking.items.reduce<Date>((earliest, item) => {
    return !earliest || item.travelDate < earliest ? item.travelDate : earliest;
  }, booking.items[0]?.travelDate ?? new Date());

  const tier = refundTierFor(earliestDeparture);
  const refundCents = calculateRefundCents(booking.totalCents, earliestDeparture);

  await prisma.$transaction(async (tx) => {
    await tx.booking.update({where: {id: booking.id}, data: {status: 'CANCELLED'}});
    for (const item of booking.items) {
      await tx.availability.updateMany({
        where: {tourId: item.tourId, date: item.travelDate},
        data: {seatsRemaining: {increment: item.guests}}
      });
    }
    if (refundCents > 0) {
      await tx.payment.updateMany({
        where: {bookingId: booking.id, status: 'PAID'},
        data: {status: 'REFUNDED'}
      });
    }
  });

  await sendBookingCancellation({
    to: booking.customerEmail,
    bookingCode: booking.code,
    customerName: booking.customerName,
    totalCents: booking.totalCents,
    currency: booking.currency,
    items: booking.items.map((item) => ({
      title: item.tour.translations[0]?.title ?? item.tour.slug,
      travelDate: item.travelDate,
      guests: item.guests,
      totalCents: item.totalCents
    })),
    refundCents
  });

  return NextResponse.json({status: 'CANCELLED', refundCents, refundPercent: tier.refundPercent});
}
