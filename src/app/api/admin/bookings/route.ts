import {NextRequest, NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {requireAdminRequest} from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const authError = requireAdminRequest(request);
  if (authError) return authError;

  const {searchParams} = new URL(request.url);
  const exportCsv = searchParams.get('export') === 'csv';

  const bookings = await prisma.booking.findMany({
    orderBy: {createdAt: 'desc'},
    include: {items: {include: {tour: {include: {translations: true}}}}, payments: true, coupon: true}
  });

  if (exportCsv) {
    const rows = [
      ['Code', 'Customer', 'Email', 'Phone', 'Status', 'Subtotal', 'Discount', 'Total', 'Created At'],
      ...bookings.map((booking) => [
        booking.code,
        booking.customerName,
        booking.customerEmail,
        booking.customerPhone,
        booking.status,
        String(booking.subtotalCents / 100),
        String(booking.discountCents / 100),
        String(booking.totalCents / 100),
        booking.createdAt.toISOString()
      ])
    ];

    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n');

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="bookings.csv"'
      }
    });
  }

  return NextResponse.json({bookings});
}
