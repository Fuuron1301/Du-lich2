# BayVoyage

BayVoyage is a production-ready Next.js booking website scaffold for original Halong Bay cruise and tour products.

## Stack

- Next.js App Router
- TypeScript
- TailwindCSS
- next-intl locale routing for `/en`, `/de`, and `/zh`
- Prisma ORM with PostgreSQL
- Stripe checkout foundation
- Resend booking email foundation
- Admin API and dashboard foundation

## Core routes

- `/en`: localized home page
- `/en/tours`: filterable tour listing
- `/en/tours/[slug]`: SEO-friendly tour detail page with booking widget
- `/en/checkout`: cart and checkout flow
- `/en/success`: booking success page
- `/en/failure`: payment failure page
- `/en/admin`: protected admin dashboard foundation

## Local development

```bash
npm install
npm run prisma:generate
npm run db:push
npm run db:seed
npm run dev
```

Create `.env` from `.env.example` before running the app.

## Validation

```bash
npm run typecheck
npm run build
```

## Deployment

See `DEPLOYMENT.md` for Vercel, database, Stripe webhook, CDN, and production checklist guidance.
