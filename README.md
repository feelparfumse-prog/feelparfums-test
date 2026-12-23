# FEEL PARFUMS

Online fragrance boutique in Dutch, French and English. Next.js 16, React 19, TypeScript, Tailwind CSS 4, PostgreSQL.

**All 15 products and 5 brands are fictional.** They are marked as demonstration products in the shop, the database and the footer.

## Start

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
cp .env.example .env.local     # Windows: copy .env.example .env.local
npm run dev
```

Open http://localhost:3000. The first start creates a local database in `data/` and loads the demo catalogue. No other software is needed.

**Admin:** put `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters) in `.env.local`, restart, and go to http://localhost:3000/admin. There is no default password. To change it, change the variable and log in again.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run db:check` | Verify Supabase schema, RLS and server permissions |
| `npm run build` then `npm start` | Production version. Without HTTPS, set `INSECURE_COOKIES=1` or you cannot log in |
| `npm run typecheck`, `npm run lint`, `npm test` | Types, code quality, unit tests |
| `npm run build && npm run test:e2e` | Browser tests (first time: `npx playwright install chromium`) |

## Manage the shop

Everything below happens in **/admin** and is live immediately.

- **Add a product:** Products → Add product. Fill in texts in three languages, at least one size with price and stock, and upload photos.
- **Change prices or stock:** open the product → Sizes, prices and stock. For a discount, also enter the lowest price of the last 30 days. EU rules require that figure.
- **Replace images:** open the product → Images. Use portrait photos, ratio 4:5, ideally 1600 × 2000 pixels. The first is the main image, the second shows on hover.
- **Categories and brands:** Brands and categories. Each category gets its own page at `/collections/<name>`.
- **Shipping, VAT, free shipping threshold, announcement bar, languages, company details:** Settings.
- **Orders, withdrawals, messages, reviews, newsletter list:** Orders and Inbox.

Edited as files:

| What | Where |
|---|---|
| Interface texts | `src/messages/nl.json`, `fr.json`, `en.json` |
| Legal pages and FAQ | `src/content/pages/<language>/` |
| Homepage photos | `public/images/campaign/`, keep the file names. If you still see the old photo, delete `.next/cache/images` and restart |
| Colours and type | `src/app/globals.css`, first block |
| Logo | `public/brand/` and `src/components/brand/` |
| Demo catalogue for new databases | `src/db/catalog.ts` |

## Connect payments

Without keys the shop runs in demonstration mode: orders are stored, nothing is charged, and the customer is told so. Fill in **one** provider.

**Mollie** (common in Belgium): create a key under Developers → API keys and set `MOLLIE_API_KEY=test_…`. The webhook is registered automatically once `SITE_URL` starts with `https://`.

**Stripe:** set `STRIPE_SECRET_KEY=sk_test_…`. In the Stripe Dashboard add a webhook to `https://your-domain/api/webhooks/stripe` with the events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` and `checkout.session.expired`, and put its secret in `STRIPE_WEBHOOK_SECRET`.

Switch on Bancontact, cards, PayPal, Apple Pay and Google Pay in the provider's own dashboard. Test every method with test keys before you use live keys. Refunds are made in that dashboard too.

Keys stay on the server. An order becomes paid only after the provider confirms the status **and** the amount.

## Connect the database (Supabase)

1. Create a project on supabase.com, in an EU region.
2. Connect → copy the **Transaction pooler** address into `DATABASE_URL`.
3. Either run `npm run db:setup` (creates the tables and loads the demo catalogue), or import the supplied `supabase-setup.sql` once into an empty project. Do not import the snapshot into a database that already contains the shop tables.
4. For uploads: Storage → create a **public** bucket `products`, then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
5. Row Level Security is switched on for every table, so the public Supabase API cannot read orders or customers. Keep it on, and connect the server as the database owner (normally `postgres`). Never expose `DATABASE_URL` in client-side code.
6. Run `npm run db:check` to verify the schema, RLS configuration, migration records and server-role permissions.

Any PostgreSQL 14+ works the same way. After changing `src/db/schema.ts`, run `npm run db:generate` and `npm run db:setup`.

## Put it online

**Vercel:** push the project to GitHub, import it, add the variables from `.env.example`, deploy. `DATABASE_URL` and the Supabase storage variables are required there: Vercel has no lasting disk, so without them every restart begins with an empty demo.

**Your own server:** `npm ci && npm run build && npm start` behind HTTPS (for example Caddy or nginx). Keep and back up the `data/` folder if you use the built-in database. Run one instance only in that case.

## Before you launch

- [ ] Replace the demo products, and take the demo sentences out of `footer.demo`, `shop.demoNote`, `home.bestText`, `about.note` and the first FAQ item
- [ ] Fill in company details in Settings
- [ ] Have the legal texts reviewed by a lawyer. Open points are highlighted on the pages. Then remove the template notice (`legal.review`)
- [ ] Confirm VAT with your accountant: Belgian rate or One Stop Shop
- [ ] For every product: ingredient list and EU responsible person
- [ ] Agree with a carrier that perfume is accepted (flammable goods)
- [ ] Connect email (`RESEND_API_KEY`, `EMAIL_FROM`). Order confirmations and the legally required withdrawal acknowledgement by email are not sent without it
- [ ] Set `SITE_URL` to your domain and `SITE_INDEXABLE=true`. Until then search engines are kept out
- [ ] Place a real test order with live keys and refund it

## How it is built

```
src/app/[locale]     Shop pages          src/lib         Pricing, filters, auth, orders, storage
src/app/admin        Admin               src/payments    Stripe and Mollie behind one interface
src/app/api          Cart, checkout,     src/db          Schema, migrations, demo catalogue
                     webhooks            src/config      Store defaults, countries, VAT, languages
src/components       Interface parts     src/messages    Translations
```

- Prices, stock and totals are calculated on the server. The browser only sends which size and how many.
- Filters live in the address bar and run in memory. That is fast up to roughly a thousand products; beyond that, move `filterProducts` to SQL.
- Login limits are kept in memory. With several server instances, use a shared store such as Redis in `src/lib/request.ts`.
- Analytics or advertising tags belong inside `<ConsentGate purpose="analytics">`, so they load only after permission.
- The photographs are original 3D renders made for this project. `design/photo-studio` contains the source (`pip install bpy pillow`, then `python shots.py hero`).
- Fonts are Cormorant Garamond and Instrument Sans, both under the SIL Open Font License and served from this site.

## Not included yet

Password reset for customers, invoices, carrier labels and tracking, discount codes, stock reservation during payment (a late shortage is flagged on the order), and newsletter sending: export the list to your email tool, which should also send a confirmation email to new subscribers.
