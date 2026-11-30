# Secret Santa

A calm Secret Santa organizer. The organizer creates a group, adds names and draws. Everyone else gets a private link to see their match: no accounts for participants, no marketing emails.

- Free for up to 6 people. A one-time $5 unlock removes the limit and adds exclusions and wishlists with gift links, for all of an organizer's groups.
- Next.js 15 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui-style components, Postgres with Drizzle.
- Payments behind a small provider interface: Polar and Dodo Payments adapters, plus a dev-only stub.

## Quick start

```bash
npm install
cp .env.example .env.local     # then fill in DATABASE_URL at least
npm run db:push                # create the tables
npm run dev                    # http://localhost:3000
```

With `PAYMENTS_PROVIDER=stub` (the dev default) the Unlock button completes a fake checkout locally. The stub is disabled in production.

## Environment variables

| Variable | Required | What it does |
|---|---|---|
| `DATABASE_URL` | yes | Postgres connection string (Neon or Supabase pooled URL works) |
| `APP_URL` | yes in production | Public site URL, no trailing slash. Used for links in emails, checkout return URLs, sitemap and canonical URLs. Set it before building |
| `NEXT_PUBLIC_CONTACT_EMAIL` | recommended | Shown on the legal and contact pages and used as the email reply-to |
| `PAYMENTS_PROVIDER` | yes in production | `polar`, `dodo` or `stub` (dev only) |
| `POLAR_ENV`, `POLAR_ACCESS_TOKEN`, `POLAR_PRODUCT_ID`, `POLAR_WEBHOOK_SECRET` | with `polar` | `POLAR_ENV` is `sandbox` or `production` |
| `DODO_ENV`, `DODO_PAYMENTS_API_KEY`, `DODO_PRODUCT_ID`, `DODO_PAYMENTS_WEBHOOK_KEY` | with `dodo` | `DODO_ENV` is `test` or `live` |
| `RESEND_API_KEY`, `RESEND_FROM` | optional | Invite emails. Without a key, emails are skipped and logged |
| `ERROR_WEBHOOK_URL` | optional | Scrubbed error reports (no emails, names, tokens, headers or IPs). Off when empty |

Register the payment webhook at `<APP_URL>/api/webhooks/payments`: Polar events `order.paid` and `order.refunded`; Dodo events `payment.succeeded` and `refund.succeeded`.

## Deploy to Vercel

1. Create a Postgres database and run `DATABASE_URL=<url> npm run db:push` once.
2. Import the repo in Vercel (Next.js preset) and add the variables above.
3. Deploy, register the webhook, and test a sandbox payment (create a 7-person group, press Unlock).
4. Before going live: switch the provider to its live mode and keys, and fill in the TrustMRR snippet placeholder in `src/app/layout.tsx`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm test` | Unit tests (draw algorithm, entitlements, payment webhooks, email templates, error scrubbing) |
| `npm run test:integration` | Paywall and paid features against a real Postgres. Needs `TEST_DATABASE_URL` pointing at a scratch database that has the schema; skipped when unset |
| `npm run db:generate` / `db:push` | Drizzle migrations |

## How it is laid out

- `src/lib/draw.ts` the draw: randomized backtracking, no self-draws, exclusions, and adding a person after the draw changing only two matches
- `src/lib/entitlements.ts` the paywall rules (6 free people; exclusions and wishlists locked)
- `src/lib/groups.ts` all database operations and gate checks
- `src/lib/payments/` provider interface, Polar, Dodo and the dev stub
- `src/app/` pages: `/new` (create), `/g/<token>` (organizer dashboard), `/r/<token>` (private reveal and wishlist), SEO pages, legal pages
- `src/app/api/webhooks/payments` payment webhook (signature checked, idempotent)

## Privacy notes

- Reveal and dashboard links are secret URLs, marked `noindex` and blocked in `robots.txt`.
- The organizer cannot see who drew whom, only who has opened their link.
- A wishlist owner never sees which items were reserved.
