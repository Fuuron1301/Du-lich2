import {NextResponse} from 'next/server';
import {Prisma} from '@prisma/client';
import {prisma} from '@/lib/prisma';
import {tourFilterSchema} from '@/lib/validators';

export async function GET(request: Request) {
  const {searchParams} = new URL(request.url);
  const filters = tourFilterSchema.parse(Object.fromEntries(searchParams));

  const where: Prisma.TourWhereInput = {
    isPublished: true,
    basePriceCents: {
      gte: filters.minPrice ? filters.minPrice * 100 : undefined,
      lte: filters.maxPrice ? filters.maxPrice * 100 : undefined
    },
    duration: filters.duration,
    destination: filters.destination || undefined,
    cruiseType: filters.cruiseType
  };

  const orderBy: Prisma.TourOrderByWithRelationInput =
    filters.sort === 'price_asc'
      ? {basePriceCents: 'asc'}
      : filters.sort === 'price_desc'
        ? {basePriceCents: 'desc'}
        : filters.sort === 'rating'
          ? {rating: 'desc'}
          : {popularity: 'desc'};

  const tours = await prisma.tour.findMany({
    where,
    orderBy,
    include: {
      translations: true,
      images: {orderBy: {position: 'asc'}},
      availability: {where: {date: {gte: new Date()}}, orderBy: {date: 'asc'}, take: 6}
    }
  });

  return NextResponse.json({tours});
}
