# Secret Santa organizer

Next.js (App Router) + TypeScript + Tailwind v4 + Drizzle/Postgres. See `.env.example`.

```
npm install
cp .env.example .env.local   # set DATABASE_URL
npm run db:push              # or apply drizzle/*.sql
npm run dev
npm test                     # draw algorithm unit tests
```

- `src/lib/draw.ts` draw algorithm (backtracking, no self-draws, exclusions, add-after-draw)
- `src/lib/entitlements.ts` paywall rules (6 free people; exclusions and wishlists locked)
- `src/lib/payments/` provider-agnostic interface + dev stub (disabled in production)
