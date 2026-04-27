import {z} from 'zod';

export const tourFilterSchema = z.object({
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().positive().optional(),
  duration: z.enum(['ONE_DAY', 'TWO_DAYS_ONE_NIGHT', 'THREE_DAYS_TWO_NIGHTS']).optional(),
  destination: z.string().trim().optional(),
  cruiseType: z.enum(['LUXURY', 'BUDGET', 'FAMILY']).optional(),
  sort: z.enum(['popularity', 'price_asc', 'price_desc', 'rating']).default('popularity')
});

export const couponSchema = z.object({
  code: z.string().trim().min(2).max(40),
  subtotalCents: z.number().int().positive()
});

export const bookingItemSchema = z.object({
  tourId: z.string().min(1),
  travelDate: z.string().datetime(),
  guests: z.number().int().min(1).max(30)
});

export const bookingSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().email(),
  customerPhone: z.string().trim().min(6).max(30),
  couponCode: z.string().trim().optional(),
  locale: z.enum(['en', 'vi', 'de', 'zh']).default('en'),
  paymentMethod: z.enum(['STRIPE', 'PAYPAL']).default('STRIPE'),
  items: z.array(bookingItemSchema).min(1).max(10)
});

export const cancelBookingSchema = z.object({
  code: z.string().trim().min(4).max(40),
  email: z.string().email()
});

export const paypalCaptureSchema = z.object({
  orderId: z.string().min(1),
  bookingCode: z.string().trim().min(4).max(40)
});

export const adminTourSchema = z.object({
  slug: z.string().trim().min(3).max(160),
  destination: z.string().trim().min(2).max(120),
  duration: z.enum(['ONE_DAY', 'TWO_DAYS_ONE_NIGHT', 'THREE_DAYS_TWO_NIGHTS']),
  cruiseType: z.enum(['LUXURY', 'BUDGET', 'FAMILY']),
  basePriceCents: z.number().int().positive(),
  isPublished: z.boolean().default(true),
  translations: z.array(z.object({
    locale: z.enum(['en', 'vi', 'de', 'zh']),
    title: z.string().trim().min(3).max(180),
    summary: z.string().trim().min(10).max(300),
    description: z.string().trim().min(20),
    metaTitle: z.string().trim().min(3).max(180),
    metaDesc: z.string().trim().min(10).max(300)
  })).min(1)
});
