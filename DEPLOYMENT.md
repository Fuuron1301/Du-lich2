# BayVoyage Deployment Guide

This guide walks through deploying BayVoyage to **Vercel** with a **Neon Postgres** database and webhook integrations for Stripe and PayPal. The project is also Cloudflare-friendly (run Cloudflare in front of Vercel; do **not** proxy the Stripe webhook URL).

---

## 1. Prerequisites

- Node.js 20+ locally
- A Vercel account
- A Postgres database — recommended: [Neon](https://neon.tech) (free tier works for staging)
- A Stripe account (live mode for production, test mode for staging)
- A Resend account with a verified sending domain
- (Optional) A PayPal developer account for sandbox/live REST API
- A custom domain configured in Vercel (e.g. `bayvoyage.com`)

---

## 2. Database — Neon Postgres

1. Create a Neon project at https://console.neon.tech.
2. Create a database named `bayvoyage` (or anything you like).
3. Copy the **pooled** connection string — Vercel needs the pooled URL because serverless functions open connections per invocation.
   - Format: `postgresql://USER:PASSWORD@ep-XYZ-pooler.region.aws.neon.tech/bayvoyage?sslmode=require`
4. Save this as `DATABASE_URL` in Vercel.
5. (Optional) Create a separate **direct** (non-pooled) URL and save as `DIRECT_URL` if you later switch Prisma to use `directUrl` for migrations.

### Schema bootstrap

Once `DATABASE_URL` is set, run from your local checkout:

```bash
DATABASE_URL="<neon-pooled-url>" npx prisma db push
DATABASE_URL="<neon-pooled-url>" npx prisma db seed   # only on staging / demo
```

For real production data, do **not** seed — instead create tours through the `/admin` UI.

---

## 3. Environment variables

Copy `.env.example` and fill in the values. In Vercel, add each variable under **Project → Settings → Environment Variables** with the appropriate scope (Production / Preview / Development).

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Neon pooled Postgres URL |
| `NEXT_PUBLIC_APP_URL` | yes | Production URL, e.g. `https://bayvoyage.com` (used by SEO, sitemap, JSON-LD, emails) |
| `ADMIN_EMAIL` | yes | Basic Auth username for `/admin` |
| `ADMIN_PASSWORD` | yes | Basic Auth password (use a long random value) |
| `STRIPE_SECRET_KEY` | yes | `sk_live_...` (production) or `sk_test_...` (staging) |
| `STRIPE_WEBHOOK_SECRET` | yes | `whsec_...` from the Stripe webhook endpoint |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | yes | `pk_live_...` / `pk_test_...` |
| `RESEND_API_KEY` | yes | API key from Resend |
| `EMAIL_FROM` | yes | Verified sender, e.g. `bookings@bayvoyage.com` |
| `ADMIN_NOTIFICATION_EMAIL` | recommended | Inbox that receives "new booking" alerts; defaults to `EMAIL_FROM` if unset |
| `PAYPAL_CLIENT_ID` | optional | Enables PayPal payment method |
| `PAYPAL_CLIENT_SECRET` | optional | Pair with `PAYPAL_CLIENT_ID` |
| `PAYPAL_ENV` | optional | `sandbox` (default) or `live` |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | optional | Reserved for future image upload work |

> ⚠️ Never commit `.env.local` or any real secret values to Git. Always rotate `ADMIN_PASSWORD`, `STRIPE_*` and `RESEND_API_KEY` if they have ever been written to a chat or shared screen.

---

## 4. Vercel project setup

1. Click **Add New… → Project** in Vercel and import this repo.
2. Framework preset is detected as **Next.js**.
3. Build command: `npm run build`. Install command: `npm install`. Output directory: leave default.
4. Add the env vars from §3 (Production scope).
5. Deploy. The first deploy will fail if `DATABASE_URL` is unreachable from Vercel; double-check Neon allows connections from Vercel (Neon does by default).

### Post-deploy

- Visit `https://your-domain.com/en` and confirm the home page renders.
- Visit `https://your-domain.com/en/admin` and authenticate with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- Visit `https://your-domain.com/sitemap.xml` — should list every tour with hreflang alternates.
- Visit `https://your-domain.com/robots.txt` — should reference the sitemap.

---

## 5. Stripe configuration

1. In the Stripe Dashboard, go to **Developers → Webhooks → Add endpoint**.
2. URL: `https://your-domain.com/api/stripe/webhook`
3. Subscribe to:
   - `checkout.session.completed`
   - `checkout.session.async_payment_succeeded`
   - `checkout.session.expired`
   - `payment_intent.payment_failed`
4. Copy the **Signing secret** and set it as `STRIPE_WEBHOOK_SECRET` in Vercel. Redeploy.
5. Test with a `4242 4242 4242 4242` test-mode payment from `/en/checkout`.

The webhook is idempotent — re-delivering the same event will not double-confirm or double-email a booking.

---

## 6. PayPal (optional)

1. Create an app in https://developer.paypal.com/dashboard/applications/sandbox.
2. Copy `Client ID` → `PAYPAL_CLIENT_ID` and `Secret` → `PAYPAL_CLIENT_SECRET`.
3. Set `PAYPAL_ENV=sandbox` for staging, `live` for production.
4. The PayPal flow uses the v2 REST API (`/v2/checkout/orders`) with `PayPal-Request-Id` for idempotency. The return URL is `https://your-domain.com/{locale}/checkout/paypal-return`.

If `PAYPAL_CLIENT_ID` is unset, `/api/checkout` falls back to a mock approve URL that confirms the booking locally — useful for staging without PayPal credentials.

---

## 7. Resend (transactional email)

1. Verify your sending domain in https://resend.com/domains.
2. Create an API key and set `RESEND_API_KEY` and `EMAIL_FROM` in Vercel.
3. Set `ADMIN_NOTIFICATION_EMAIL` to the address that should receive new-booking alerts.
4. Test by completing a booking — both the customer confirmation and the admin notification should arrive.

---

## 8. Cloudflare / CDN

- Vercel serves images via its built-in optimizer (`next/image`); BayVoyage configures `image/avif` + `image/webp` and a 1-year `Cache-Control` header for `/images/*`.
- If you front Vercel with Cloudflare, **bypass the Stripe webhook path** in the Cloudflare proxy rules — Stripe sometimes hits aggressive Cloudflare edge rules that strip required headers.
- Static assets in `public/images` are immutable; safe to cache for a year.
- Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control`) are configured in `next.config.mjs`.

---

## 9. GitHub Actions CI

`.github/workflows/ci.yml` runs `npm run lint`, `npm run typecheck`, and `npm run build` on every push to `main` and every pull request. It uses placeholder env vars for build-time safety. Ensure GitHub Actions billing is unlocked on the repo for it to actually run.

---

## 10. Production checklist

- [ ] Replace sample tours and placeholder SVGs with owned/licensed photos
- [ ] Verify translations for `en`, `vi`, `de`, `zh` are reviewed
- [ ] Set `NEXT_PUBLIC_APP_URL` to the canonical production URL
- [ ] Stripe is in **live** mode and the webhook signing secret is correct
- [ ] Resend domain is verified, `EMAIL_FROM` matches a verified sender
- [ ] `ADMIN_PASSWORD` is rotated to a strong unique value (consider migrating to a real auth provider before opening admin to multiple operators)
- [ ] `/sitemap.xml` and `/robots.txt` resolve and are submitted to Google Search Console
- [ ] Run Lighthouse on the home page and a tour detail; target Performance / SEO / Accessibility ≥ 90
- [ ] Run a test booking + cancellation end-to-end and confirm refund email and seat restoration
- [ ] Configure database backups in Neon (point-in-time restore is on by default)
