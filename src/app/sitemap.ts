import type {MetadataRoute} from 'next';
import {prisma} from '@/lib/prisma';
import {defaultLocale, locales} from '@/i18n/routing';

const STATIC_PATHS = ['', '/tours', '/bookings'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');
  const tours = await prisma.tour
    .findMany({where: {isPublished: true}, select: {slug: true, updatedAt: true}, orderBy: {updatedAt: 'desc'}})
    .catch(() => []);

  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];

  for (const path of STATIC_PATHS) {
    entries.push({
      url: `${baseUrl}/${defaultLocale}${path}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: path === '' ? 1 : 0.7,
      alternates: {
        languages: Object.fromEntries(locales.map((locale) => [locale, `${baseUrl}/${locale}${path}`]))
      }
    });
  }

  for (const tour of tours) {
    entries.push({
      url: `${baseUrl}/${defaultLocale}/tours/${tour.slug}`,
      lastModified: tour.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.8,
      alternates: {
        languages: Object.fromEntries(locales.map((locale) => [locale, `${baseUrl}/${locale}/tours/${tour.slug}`]))
      }
    });
  }

  return entries;
}
