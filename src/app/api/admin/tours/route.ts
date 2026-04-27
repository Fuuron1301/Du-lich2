import {NextRequest, NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {requireAdminRequest} from '@/lib/admin-auth';
import {adminTourSchema} from '@/lib/validators';

export async function GET(request: NextRequest) {
  const authError = requireAdminRequest(request);
  if (authError) return authError;

  const tours = await prisma.tour.findMany({
    orderBy: {updatedAt: 'desc'},
    include: {translations: true, images: true, availability: {take: 5, orderBy: {date: 'asc'}}}
  });

  return NextResponse.json({tours});
}

export async function POST(request: NextRequest) {
  const authError = requireAdminRequest(request);
  if (authError) return authError;

  const payload = adminTourSchema.parse(await request.json());

  const tour = await prisma.tour.create({
    data: {
      slug: payload.slug,
      destination: payload.destination,
      duration: payload.duration,
      cruiseType: payload.cruiseType,
      basePriceCents: payload.basePriceCents,
      isPublished: payload.isPublished,
      translations: {create: payload.translations},
      images: {create: [{url: '/images/bay-sunrise.svg', alt: payload.translations[0].title, position: 0}]}
    },
    include: {translations: true, images: true}
  });

  return NextResponse.json({tour}, {status: 201});
}
