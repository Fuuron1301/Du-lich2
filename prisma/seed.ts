import bcrypt from 'bcryptjs';
import {PrismaClient, Role} from '@prisma/client';

const prisma = new PrismaClient();

const locales = ['en', 'de', 'zh'];

const tourSeeds = [
  {
    slug: 'halong-bay-2d1n-aurora-voyage',
    destination: 'Halong Bay',
    duration: 'TWO_DAYS_ONE_NIGHT' as const,
    cruiseType: 'LUXURY' as const,
    basePriceCents: 18900,
    popularity: 96,
    rating: 4.8,
    reviewCount: 128,
    image: '/images/bay-sunrise.svg',
    titles: {
      en: 'Aurora Voyage 2D1N Halong Bay Cruise',
      de: 'Aurora Voyage 2T1N Halong-Bucht Kreuzfahrt',
      zh: '曙光之旅下龙湾2天1晚邮轮'
    },
    summary: 'Boutique overnight bay journey with kayaking, sunset dining and quiet anchorage.',
    description: 'A refined overnight route designed for travelers who want scenic limestone views, balanced activities and comfortable cabins without rushing the experience.'
  },
  {
    slug: 'lan-ha-bay-family-cove-3d2n',
    destination: 'Lan Ha Bay',
    duration: 'THREE_DAYS_TWO_NIGHTS' as const,
    cruiseType: 'FAMILY' as const,
    basePriceCents: 29900,
    popularity: 91,
    rating: 4.7,
    reviewCount: 84,
    image: '/images/family-cove.svg',
    titles: {
      en: 'Family Cove 3D2N Lan Ha Bay Cruise',
      de: 'Family Cove 3T2N Lan-Ha-Bucht Kreuzfahrt',
      zh: '亲子海湾兰哈湾3天2晚邮轮'
    },
    summary: 'Longer family-friendly itinerary with gentle kayaking, swimming spots and flexible meals.',
    description: 'A relaxed three-day cruise for families and small groups, combining open-water scenery, child-friendly pacing and comfortable shared spaces.'
  },
  {
    slug: 'bai-tu-long-quiet-bay-one-day',
    destination: 'Bai Tu Long Bay',
    duration: 'ONE_DAY' as const,
    cruiseType: 'BUDGET' as const,
    basePriceCents: 7900,
    popularity: 88,
    rating: 4.6,
    reviewCount: 67,
    image: '/images/quiet-bay.svg',
    titles: {
      en: 'Quiet Bay 1 Day Bai Tu Long Cruise',
      de: 'Quiet Bay 1 Tag Bai-Tu-Long Kreuzfahrt',
      zh: '静湾拜子龙湾一日邮轮'
    },
    summary: 'Efficient day cruise with scenic viewpoints, lunch onboard and peaceful water time.',
    description: 'A value-focused day itinerary for travelers who want a concise bay experience with original route planning and transparent inclusions.'
  },
  {
    slug: 'halong-emerald-lagoon-luxury-3d2n',
    destination: 'Halong Bay',
    duration: 'THREE_DAYS_TWO_NIGHTS' as const,
    cruiseType: 'LUXURY' as const,
    basePriceCents: 34900,
    popularity: 94,
    rating: 4.9,
    reviewCount: 112,
    image: '/images/emerald-lagoon.svg',
    titles: {
      en: 'Emerald Lagoon Luxury 3D2N Cruise',
      de: 'Emerald Lagoon Luxus 3T2N Kreuzfahrt',
      zh: '翡翠泻湖豪华3天2晚邮轮'
    },
    summary: 'Premium slow-travel program with private corners, chef-led meals and lagoon visits.',
    description: 'A premium three-day itinerary for guests who value space, calm service and a slower bay rhythm with memorable scenic stops.'
  }
];

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'change-this-password';

  await prisma.user.upsert({
    where: {email: adminEmail},
    update: {role: Role.ADMIN},
    create: {
      email: adminEmail,
      name: 'Admin',
      role: Role.ADMIN,
      passwordHash: await bcrypt.hash(adminPassword, 12)
    }
  });

  await prisma.coupon.upsert({
    where: {code: 'BAYWELCOME'},
    update: {},
    create: {code: 'BAYWELCOME', percentOff: 10, maxRedemptions: 500}
  });

  for (const seed of tourSeeds) {
    const tour = await prisma.tour.upsert({
      where: {slug: seed.slug},
      update: {
        destination: seed.destination,
        duration: seed.duration,
        cruiseType: seed.cruiseType,
        basePriceCents: seed.basePriceCents,
        popularity: seed.popularity,
        rating: seed.rating,
        reviewCount: seed.reviewCount,
        isPublished: true
      },
      create: {
        slug: seed.slug,
        destination: seed.destination,
        duration: seed.duration,
        cruiseType: seed.cruiseType,
        basePriceCents: seed.basePriceCents,
        popularity: seed.popularity,
        rating: seed.rating,
        reviewCount: seed.reviewCount,
        translations: {
          create: locales.map((locale) => ({
            locale,
            title: seed.titles[locale as keyof typeof seed.titles],
            summary: seed.summary,
            description: seed.description,
            metaTitle: seed.titles[locale as keyof typeof seed.titles],
            metaDesc: seed.summary
          }))
        },
        images: {
          create: [
            {url: seed.image, alt: seed.titles.en, position: 0},
            {url: seed.image, alt: `${seed.titles.en} gallery view`, position: 1}
          ]
        },
        itinerary: {
          create: [
            {day: 1, time: '08:00', title: 'Harbor welcome', description: 'Meet the crew, confirm details and board with light refreshments.'},
            {day: 1, time: '12:00', title: 'Scenic lunch', description: 'Cruise through calm passages while lunch is served onboard.'},
            {day: seed.duration === 'ONE_DAY' ? 1 : 2, time: '09:00', title: 'Morning bay activity', description: 'Enjoy kayaking, swimming or a quiet viewpoint depending on conditions.'}
          ]
        },
        services: {
          create: [
            {kind: 'INCLUDED', label: 'Licensed onboard crew'},
            {kind: 'INCLUDED', label: 'Meals listed in itinerary'},
            {kind: 'INCLUDED', label: 'Shared activity equipment'},
            {kind: 'EXCLUDED', label: 'Personal travel insurance'},
            {kind: 'EXCLUDED', label: 'Premium beverages'},
            {kind: 'EXCLUDED', label: 'Private transfers unless selected'}
          ]
        },
        reviews: {
          create: [
            {author: 'Maya R.', rating: 5, title: 'Smooth booking and calm route', body: 'The schedule felt balanced and the checkout was easy to understand.'},
            {author: 'Jonas K.', rating: 4, title: 'Great value for the itinerary', body: 'Clear inclusions and friendly service made planning simple.'}
          ]
        }
      }
    });

    for (let day = 3; day < 33; day += 3) {
      const date = new Date();
      date.setUTCDate(date.getUTCDate() + day);
      date.setUTCHours(0, 0, 0, 0);

      await prisma.availability.upsert({
        where: {tourId_date: {tourId: tour.id, date}},
        update: {},
        create: {
          tourId: tour.id,
          date,
          seatsTotal: 24,
          seatsRemaining: 18,
          priceCents: seed.basePriceCents
        }
      });
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
