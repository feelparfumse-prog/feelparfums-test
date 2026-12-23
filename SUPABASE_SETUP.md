# Feel Parfums — Supabase connection

The supplied `supabase-setup.sql` is the SQL snapshot for this exact application schema. Its Drizzle migration hashes match `src/db/migrations/0000_init.sql` and `0001_row_level_security.sql` byte-for-byte. The app uses `DATABASE_URL` through Drizzle/Postgres.js on the server; it does not use the Supabase browser Data API for customer or order data.

## Fresh Supabase project

1. Create a Supabase project in an EU region.
2. Open **SQL Editor** and run `supabase-setup.sql` once in that empty project. It creates all 13 shop tables, enables RLS, and loads the clearly marked fictional demo catalogue.
3. In **Connect**, choose the **Transaction pooler** and copy its PostgreSQL connection URI. Use the database-owner account (normally `postgres`), not the public `anon` key.
4. Put the URI in `.env.local` as `DATABASE_URL=...`. Keep it server-side; never prefix it with `NEXT_PUBLIC_` and never put it in browser code.
5. Run `npm run db:check`. It verifies the 13 expected tables, RLS state, server-role privileges and Drizzle migration records.
6. Run `npm run dev` or deploy the app with the same server-only environment variable.

## Alternative setup

Instead of importing `supabase-setup.sql`, you can leave the database empty and run `npm run db:setup`. This applies the same two checked-in migrations and seeds the demo catalogue. Do not run both setup methods on a non-empty database unless you know its state; the SQL snapshot is intended for an empty project.

## Security model

RLS is enabled on every shop table, with no public policies. This intentionally blocks direct reads and writes through Supabase's public Data API. The Next.js server connects using the database-owner role, which can access the tables while the browser cannot. Never expose `DATABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` to the client. The optional `SUPABASE_SERVICE_ROLE_KEY` is used only by the server-side image-storage helper.

Do not change the RLS migration to add broad `anon` or `authenticated` policies for orders, users, sessions, messages, subscribers or settings. If a future feature needs browser-side Supabase access, design narrowly scoped policies for that specific feature instead of opening the shop tables.

## Important before launch

The included 15 products and 5 brands are fictional demo content. Replace them with real, authorised product data, stock, prices, ingredient lists and EU responsible-person details before taking live orders. Payment keys, shipping arrangements, VAT settings, legal texts and email delivery also need real production configuration.
