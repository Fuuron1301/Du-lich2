import {Prisma} from '@prisma/client';
import {prisma} from '@/lib/prisma';

export type TourListItem = Prisma.TourGetPayload<{
  include: {translations: true; images: true; availability: true};
}>;

export type TourDetail = Prisma.TourGetPayload<{
  include: {translations: true; images: true; itinerary: true; services: true; reviews: true; availability: true};
}>;

export const TOURS_PAGE_SIZE = 9;

export async function getFeaturedTours(locale: string) {
  return prisma.tour.findMany({
    where: {isPublished: true},
    orderBy: [{popularity: 'desc'}, {rating: 'desc'}],
    take: 3,
    include: {
      translations: {where: {locale}},
      images: {orderBy: {position: 'asc'}},
      availability: {where: {date: {gte: new Date()}}, orderBy: {date: 'asc'}, take: 3}
    }
  });
}

export type GetToursInput = {
  locale: string;
  minPrice?: number;
  maxPrice?: number;
  duration?: string;
  destination?: string;
  cruiseType?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
};

export async function getTours(input: GetToursInput) {
  const where: Prisma.TourWhereInput = {
    isPublished: true,
    duration: input.duration as never,
    destination: input.destination || undefined,
    cruiseType: input.cruiseType as never,
    basePriceCents: {
      gte: input.minPrice ? input.minPrice * 100 : undefined,
      lte: input.maxPrice ? input.maxPrice * 100 : undefined
    }
  };

  const orderBy: Prisma.TourOrderByWithRelationInput =
    input.sort === 'price_asc'
      ? {basePriceCents: 'asc'}
      : input.sort === 'price_desc'
        ? {basePriceCents: 'desc'}
        : input.sort === 'rating'
          ? {rating: 'desc'}
          : {popularity: 'desc'};

  const pageSize = input.pageSize ?? TOURS_PAGE_SIZE;
  const page = Math.max(1, input.page ?? 1);

  const [items, total] = await Promise.all([
    prisma.tour.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        translations: {where: {locale: input.locale}},
        images: {orderBy: {position: 'asc'}},
        availability: {where: {date: {gte: new Date()}}, orderBy: {date: 'asc'}, take: 5}
      }
    }),
    prisma.tour.count({where})
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize))
  };
}

export async function getDestinationOptions() {
  const tours = await prisma.tour.findMany({
    where: {isPublished: true},
    select: {destination: true},
    distinct: ['destination'],
    orderBy: {destination: 'asc'}
  });
  return tours.map((tour) => tour.destination);
}

export async function getTourBySlug(slug: string) {
  return prisma.tour.findUnique({
    where: {slug},
    include: {
      translations: true,
      images: {orderBy: {position: 'asc'}},
      itinerary: {orderBy: [{day: 'asc'}, {time: 'asc'}]},
      services: true,
      reviews: {orderBy: {createdAt: 'desc'}},
      availability: {where: {date: {gte: new Date()}}, orderBy: {date: 'asc'}, take: 60}
    }
  });
}

export function getTourTranslation<TTranslation extends {locale: string}>(tour: {translations: TTranslation[]}, locale: string): TTranslation | undefined {
  return tour.translations.find((translation) => translation.locale === locale) ?? tour.translations[0];
}
