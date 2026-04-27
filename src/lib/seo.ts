import type {Tour, TourImage, TourTranslation} from '@prisma/client';

export function tourJsonLd(tour: Tour & {translations: TourTranslation[]; images: TourImage[]}, locale: string) {
  const translation = tour.translations.find((item) => item.locale === locale) ?? tour.translations[0];

  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: translation?.title,
    description: translation?.description,
    image: tour.images.map((image) => image.url),
    offers: {
      '@type': 'Offer',
      price: tour.basePriceCents / 100,
      priceCurrency: tour.currency,
      availability: 'https://schema.org/InStock',
      url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/tours/${tour.slug}`
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: tour.rating,
      reviewCount: tour.reviewCount
    },
    touristType: tour.cruiseType.toLowerCase()
  };
}
