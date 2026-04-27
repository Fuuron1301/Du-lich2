import {redirect} from 'next/navigation';
import {prisma} from '@/lib/prisma';
import type {Locale} from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function PaypalReturnPage({
  params,
  searchParams
}: {
  params: {locale: Locale};
  searchParams: {bookingCode?: string; token?: string};
}) {
  const bookingCode = searchParams.bookingCode;
  const orderId = searchParams.token;
  if (!bookingCode || !orderId) {
    redirect(`/${params.locale}/failure`);
  }

  const booking = await prisma.booking.findUnique({where: {code: bookingCode}});
  if (!booking) {
    redirect(`/${params.locale}/failure`);
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';
  const response = await fetch(`${baseUrl || ''}/api/paypal/capture`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({orderId, bookingCode}),
    cache: 'no-store'
  }).catch(() => null);

  if (!response || !response.ok) {
    redirect(`/${params.locale}/failure`);
  }
  redirect(`/${params.locale}/success?booking=${bookingCode}`);
}
