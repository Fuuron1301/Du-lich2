# BayVoyage Deployment Guide

## 1. Prerequisites

- Node.js 20+
- PostgreSQL database
- Stripe account and webhook endpoint
- Resend account for transactional email
- Vercel project connected to this repository

## 2. Environment variables

Copy `.env.example` to your local environment and configure these values in Vercel:

- `DATABASE_URL`: PostgreSQL connection string
- `NEXT_PUBLIC_APP_URL`: production site URL
- `ADMIN_EMAIL`: admin Basic Auth email
- `ADMIN_PASSWORD`: admin Basic Auth password
- `STRIPE_SECRET_KEY`: Stripe secret key
- `STRIPE_WEBHOOK_SECRET`: Stripe webhook signing secret
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: Stripe publishable key
- `RESEND_API_KEY`: Resend API key
- `EMAIL_FROM`: verified sender email
- `PAYPAL_CLIENT_ID`: optional PayPal client ID
- `PAYPAL_CLIENT_SECRET`: optional PayPal secret

## 3. Local setup

```bash
npm install
npm run prisma:generate
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000/en`.

## 4. Stripe webhook

Create a Stripe webhook endpoint:

```text
https://your-domain.com/api/stripe/webhook
```

Subscribe to:

- `checkout.session.completed`
- `checkout.session.expired`
- `payment_intent.payment_failed`

## 5. Vercel deployment

1. Import the project into Vercel.
2. Add all environment variables.
3. Attach a PostgreSQL database.
4. Deploy the application.
5. Run the database migration/push command in a protected deployment workflow.
6. Seed only staging/demo environments unless you want sample products in production.

## 6. Cloudflare/CDN readiness

- Static assets live in `public/images` and are safe for CDN caching.
- Next.js image optimization is configured for modern formats.
- Security headers are configured in `next.config.mjs`.
- Add Cloudflare in front of Vercel only after verifying Stripe webhooks are not blocked.

## 7. Production checklist

- Replace sample tours with real inventory.
- Replace placeholder SVGs with owned/licensed images.
- Verify all translations and SEO metadata.
- Configure Stripe live keys.
- Configure Resend verified sender/domain.
- Protect admin routes at the edge or with a full auth provider for larger teams.
- Run Lighthouse checks for `/en`, `/en/tours`, and key detail pages.
