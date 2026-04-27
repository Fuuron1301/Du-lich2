import {NextRequest, NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {requireAdminRequest} from '@/lib/admin-auth';
import {adminTourSchema} from '@/lib/validators';

export async function PATCH(request: NextRequest, {params}: {params: {id: string}}) {
  const authError = requireAdminRequest(request);
  if (authError) return authError;

  const payload = adminTourSchema.partial().parse(await request.json());

  const tour = await prisma.tour.update({
    where: {id: params.id},
    data: {
      slug: payload.slug,
      destination: payload.destination,
      duration: payload.duration,
      cruiseType: payload.cruiseType,
      basePriceCents: payload.basePriceCents,
      isPublished: payload.isPublished,
      translations: payload.translations
        ? {
            deleteMany: {},
            create: payload.translations
          }
        : undefined
    },
    include: {translations: true, images: true}
  });

  return NextResponse.json({tour});
}

export async function DELETE(request: NextRequest, {params}: {params: {id: string}}) {
  const authError = requireAdminRequest(request);
  if (authError) return authError;

  const tour = await prisma.tour.update({
    where: {id: params.id},
    data: {isPublished: false}
  });

  return NextResponse.json({tour});
}
