import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';

export async function GET(_request: Request, {params}: {params: {code: string}}) {
  const url = new URL(_request.url);
  const email = url.searchParams.get('email');
  if (!email) {
    return NextResponse.json({error: 'email query param required'}, {status: 400});
  }
  const booking = await prisma.booking.findUnique({
    where: {code: params.code},
    include: {items: {include: {tour: {include: {translations: true}}}}}
  });
  if (!booking || booking.customerEmail.toLowerCase() !== email.toLowerCase()) {
    return NextResponse.json({error: 'Not found'}, {status: 404});
  }
  return NextResponse.json({booking});
}
