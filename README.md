# BayVoyage

BayVoyage is a production-ready Next.js booking platform for original Halong Bay cruise and tour products. It ships with a multi-step booking flow, Stripe + PayPal payments, refund-aware cancellation, an admin dashboard, four locales (`en`, `vi`, `de`, `zh`), ISR, sitemap, and JSON-LD SEO.

## Stack

- Next.js 14 (App Router) + TypeScript + TailwindCSS
- Prisma ORM + PostgreSQL (Neon for production)
- next-intl for `/en`, `/vi`, `/de`, `/zh` locales
- Stripe Checkout + webhook (idempotent)
- PayPal v2 REST orders (sandbox/live)
- Resend transactional email (booking confirmation + admin notification + cancellation)
- Basic Auth for `/admin`

## Routes

| Path | Notes |
| --- | --- |
| `/{locale}` | Home with featured tours, JSON-LD `Organization` + `WebSite` |
| `/{locale}/tours` | Filterable, sortable, paginated listing (ISR 5 min) |
| `/{locale}/tours/[slug]` | Detail with gallery, itinerary, calendar, reviews, JSON-LD `TouristTrip` (ISR 10 min) |
| `/{locale}/checkout` | 3-step cart → traveler → payment flow |
| `/{locale}/checkout/paypal-return` | PayPal capture handler |
| `/{locale}/success` · `/{locale}/failure` | Post-payment landing pages |
| `/{locale}/bookings` | Self-service booking lookup |
| `/{locale}/bookings/[code]` | Booking detail with refund-aware cancel button |
| `/{locale}/admin` | Overview · Tours · Availability · Bookings · Users (Basic Auth) |
| `/sitemap.xml` · `/robots.txt` | Auto-generated |

## Local development

```bash
cp .env.example .env
npm install
npm run prisma:generate
npm run db:push
npm run db:seed   # 4 sample tours, 4 locale translations each
npm run dev
```

Default admin credentials from the seed: `admin@bayvoyage.local` / `admin123` (set via `ADMIN_EMAIL` / `ADMIN_PASSWORD`).

Open `http://localhost:3000/en` (or `/vi`, `/de`, `/zh`).

## Validation

```bash
npm run lint
npm run typecheck
npm run build
```

## Deployment

See `DEPLOYMENT.md` for the full Vercel + Neon + Stripe + PayPal + Resend + Cloudflare guide and production checklist.

## Original work

All visual design, photography, and copy in this repository are original — no assets are copied from any third-party booking site. Replace the sample SVGs in `public/images/` with your own licensed photography before going live.
