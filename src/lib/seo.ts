import type {Tour, TourImage, TourTranslation} from '@prisma/client';

export function organizationJsonLd(locale: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: 'BayVoyage',
    url: `${baseUrl}/${locale}`,
    logo: `${baseUrl}/images/bay-sunrise.svg`,
    description: 'BayVoyage - boutique Halong Bay cruise booking platform',
    areaServed: 'VN'
  };
}

export function websiteJsonLd(locale: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'BayVoyage',
    url: `${baseUrl}/${locale}`,
    inLanguage: locale,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${baseUrl}/${locale}/tours?destination={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };
}

export function tourJsonLd(tour: Tour & {translations: TourTranslation[]; images: TourImage[]}, locale: string) {
  const translation = tour.translations.find((item) => item.locale === locale) ?? tour.translations[0];
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';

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
      url: `${baseUrl}/${locale}/tours/${tour.slug}`
    },
    aggregateRating:
      tour.reviewCount > 0
        ? {
            '@type': 'AggregateRating',
            ratingValue: tour.rating,
            reviewCount: tour.reviewCount
          }
        : undefined,
    touristType: tour.cruiseType.toLowerCase()
  };
}

export function breadcrumbJsonLd(items: Array<{label: string; href: string}>) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: `${baseUrl}${item.href}`
    }))
  };
}
