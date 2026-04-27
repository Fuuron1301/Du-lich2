import bcrypt from 'bcryptjs';
import {PrismaClient, Role} from '@prisma/client';

const prisma = new PrismaClient();

const locales = ['en', 'vi', 'de', 'zh'] as const;

type SeedLocale = (typeof locales)[number];
type LocaleStrings = Record<SeedLocale, string>;

const tourSeeds: Array<{
  slug: string;
  destination: string;
  duration: 'ONE_DAY' | 'TWO_DAYS_ONE_NIGHT' | 'THREE_DAYS_TWO_NIGHTS';
  cruiseType: 'LUXURY' | 'BUDGET' | 'FAMILY';
  basePriceCents: number;
  popularity: number;
  rating: number;
  reviewCount: number;
  image: string;
  titles: LocaleStrings;
  summaries: LocaleStrings;
  descriptions: LocaleStrings;
}> = [
  {
    slug: 'halong-bay-2d1n-aurora-voyage',
    destination: 'Halong Bay',
    duration: 'TWO_DAYS_ONE_NIGHT',
    cruiseType: 'LUXURY',
    basePriceCents: 18900,
    popularity: 96,
    rating: 4.8,
    reviewCount: 128,
    image: '/images/bay-sunrise.svg',
    titles: {
      en: 'Aurora Voyage 2D1N Halong Bay Cruise',
      vi: 'Aurora Voyage Du thuyền Hạ Long 2N1Đ',
      de: 'Aurora Voyage 2T1N Halong-Bucht Kreuzfahrt',
      zh: '曙光之旅下龙湾2天1晚邮轮'
    },
    summaries: {
      en: 'Boutique overnight bay journey with kayaking, sunset dining and quiet anchorage.',
      vi: 'Hành trình qua đêm tinh tế với chèo kayak, bữa tối ngắm hoàng hôn và bãi neo yên tĩnh.',
      de: 'Boutique-Übernachtreise mit Kajak, Sundownern und ruhigem Ankerplatz.',
      zh: '精品过夜行程，含皮划艇、日落晚餐与宁静停泊。'
    },
    descriptions: {
      en: 'A refined overnight route designed for travelers who want scenic limestone views, balanced activities and comfortable cabins without rushing the experience.',
      vi: 'Hành trình qua đêm tinh chỉnh, dành cho khách muốn ngắm núi đá vôi, hoạt động cân đối và cabin thoải mái mà không vội vã.',
      de: 'Eine durchdachte Übernachtroute für Gäste, die Kalksteinkulissen, ausgewogene Aktivitäten und komfortable Kabinen ohne Hektik schätzen.',
      zh: '精心打造的过夜路线，适合希望细赏石灰岩美景、节奏均衡且舱房舒适的旅客。'
    }
  },
  {
    slug: 'lan-ha-bay-family-cove-3d2n',
    destination: 'Lan Ha Bay',
    duration: 'THREE_DAYS_TWO_NIGHTS',
    cruiseType: 'FAMILY',
    basePriceCents: 29900,
    popularity: 91,
    rating: 4.7,
    reviewCount: 84,
    image: '/images/family-cove.svg',
    titles: {
      en: 'Family Cove 3D2N Lan Ha Bay Cruise',
      vi: 'Family Cove Du thuyền Lan Hạ 3N2Đ',
      de: 'Family Cove 3T2N Lan-Ha-Bucht Kreuzfahrt',
      zh: '亲子海湾兰哈湾3天2晚邮轮'
    },
    summaries: {
      en: 'Longer family-friendly itinerary with gentle kayaking, swimming spots and flexible meals.',
      vi: 'Lịch trình dài thân thiện với gia đình: chèo kayak nhẹ, điểm bơi và bữa ăn linh hoạt.',
      de: 'Längere familienfreundliche Route mit sanftem Kajak, Badeplätzen und flexiblen Mahlzeiten.',
      zh: '亲子友好的较长行程，含轻度皮划艇、游泳点与灵活餐饮。'
    },
    descriptions: {
      en: 'A relaxed three-day cruise for families and small groups, combining open-water scenery, child-friendly pacing and comfortable shared spaces.',
      vi: 'Du thuyền 3 ngày thư giãn cho gia đình và nhóm nhỏ, kết hợp cảnh vịnh mở, nhịp độ phù hợp trẻ em và không gian chung thoải mái.',
      de: 'Eine entspannte dreitägige Kreuzfahrt für Familien und kleine Gruppen mit offener Buchtkulisse, kinderfreundlichem Tempo und komfortablen Gemeinschaftsräumen.',
      zh: '为家庭与小团体打造的三日轻松行程，融合开阔湾景、适合孩子的节奏与舒适共享空间。'
    }
  },
  {
    slug: 'bai-tu-long-quiet-bay-one-day',
    destination: 'Bai Tu Long Bay',
    duration: 'ONE_DAY',
    cruiseType: 'BUDGET',
    basePriceCents: 7900,
    popularity: 88,
    rating: 4.6,
    reviewCount: 67,
    image: '/images/quiet-bay.svg',
    titles: {
      en: 'Quiet Bay 1 Day Bai Tu Long Cruise',
      vi: 'Quiet Bay Du thuyền Bái Tử Long 1 ngày',
      de: 'Quiet Bay 1 Tag Bai-Tu-Long Kreuzfahrt',
      zh: '静湾拜子龙湾一日邮轮'
    },
    summaries: {
      en: 'Efficient day cruise with scenic viewpoints, lunch onboard and peaceful water time.',
      vi: 'Tour 1 ngày hiệu quả với điểm ngắm cảnh, bữa trưa trên thuyền và thời gian thả mình trên vịnh.',
      de: 'Effiziente Tagesfahrt mit Aussichtspunkten, Mittagessen an Bord und ruhiger Zeit auf dem Wasser.',
      zh: '高效一日游，含观景点、船上午餐与宁静水上时光。'
    },
    descriptions: {
      en: 'A value-focused day itinerary for travelers who want a concise bay experience with original route planning and transparent inclusions.',
      vi: 'Lịch trình một ngày tiết kiệm cho khách muốn trải nghiệm vịnh ngắn gọn, lộ trình nguyên bản và dịch vụ minh bạch.',
      de: 'Eine preisbewusste Tagesroute für Gäste, die eine kompakte Buchterfahrung mit eigener Routenplanung und transparenten Leistungen suchen.',
      zh: '面向预算友好的一日行程，提供原创路线规划与透明服务清单。'
    }
  },
  {
    slug: 'halong-emerald-lagoon-luxury-3d2n',
    destination: 'Halong Bay',
    duration: 'THREE_DAYS_TWO_NIGHTS',
    cruiseType: 'LUXURY',
    basePriceCents: 34900,
    popularity: 94,
    rating: 4.9,
    reviewCount: 112,
    image: '/images/emerald-lagoon.svg',
    titles: {
      en: 'Emerald Lagoon Luxury 3D2N Cruise',
      vi: 'Emerald Lagoon Du thuyền cao cấp 3N2Đ',
      de: 'Emerald Lagoon Luxus 3T2N Kreuzfahrt',
      zh: '翡翠泻湖豪华3天2晚邮轮'
    },
    summaries: {
      en: 'Premium slow-travel program with private corners, chef-led meals and lagoon visits.',
      vi: 'Chương trình slow-travel cao cấp với góc riêng, ẩm thực đầu bếp dẫn dắt và ghé hồ phá.',
      de: 'Premium-Slow-Travel-Programm mit privaten Ecken, küchenchefgeführten Menüs und Lagunenstopps.',
      zh: '高端慢旅程序，含私享角落、主厨菜单与潟湖造访。'
    },
    descriptions: {
      en: 'A premium three-day itinerary for guests who value space, calm service and a slower bay rhythm with memorable scenic stops.',
      vi: 'Lịch trình ba ngày cao cấp cho khách trân trọng không gian, dịch vụ điềm tĩnh và nhịp độ chậm trên vịnh với những điểm dừng ấn tượng.',
      de: 'Eine dreitägige Premiumroute für Gäste, die Raum, ruhigen Service und einen entspannten Buchtrhythmus mit eindrucksvollen Stopps schätzen.',
      zh: '为重视空间感、平静服务与缓慢节奏并搭配难忘景点的旅客打造的三日高端行程。'
    }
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
            title: seed.titles[locale],
            summary: seed.summaries[locale],
            description: seed.descriptions[locale],
            metaTitle: seed.titles[locale],
            metaDesc: seed.summaries[locale]
          }))
        },
        images: {
          create: [
            {url: seed.image, alt: seed.titles.en, position: 0},
            {url: '/images/bay-sunrise.svg', alt: `${seed.titles.en} bay view`, position: 1},
            {url: '/images/emerald-lagoon.svg', alt: `${seed.titles.en} lagoon view`, position: 2},
            {url: '/images/quiet-bay.svg', alt: `${seed.titles.en} quiet anchor`, position: 3}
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
