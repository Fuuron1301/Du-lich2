import {NextRequest, NextResponse} from 'next/server';
import {z} from 'zod';
import {prisma} from '@/lib/prisma';
import {requireAdminRequest} from '@/lib/admin-auth';

const availabilitySchema = z.object({
  tourId: z.string().min(1),
  date: z.string().datetime(),
  seatsTotal: z.number().int().min(0),
  seatsRemaining: z.number().int().min(0),
  priceCents: z.number().int().positive().optional()
});

export async function GET(request: NextRequest) {
  const authError = requireAdminRequest(request);
  if (authError) return authError;

  const {searchParams} = new URL(request.url);
  const tourId = searchParams.get('tourId') ?? undefined;

  const availability = await prisma.availability.findMany({
    where: {tourId},
    orderBy: {date: 'asc'},
    include: {tour: {include: {translations: true}}}
  });

  return NextResponse.json({availability});
}

export async function POST(request: NextRequest) {
  const authError = requireAdminRequest(request);
  if (authError) return authError;

  const payload = availabilitySchema.parse(await request.json());
  const date = new Date(payload.date);

  const availability = await prisma.availability.upsert({
    where: {tourId_date: {tourId: payload.tourId, date}},
    update: {
      seatsTotal: payload.seatsTotal,
      seatsRemaining: payload.seatsRemaining,
      priceCents: payload.priceCents
    },
    create: {
      tourId: payload.tourId,
      date,
      seatsTotal: payload.seatsTotal,
      seatsRemaining: payload.seatsRemaining,
      priceCents: payload.priceCents
    }
  });

  return NextResponse.json({availability});
}
