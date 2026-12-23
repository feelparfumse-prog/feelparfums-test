# Feel Parfums — The Perfume Atelier

This version applies the selected **The Perfume Atelier** art direction across the existing Next.js storefront while preserving the application's routes, database schema, commerce actions, and Supabase integration.

## Design system

- Paper / background: `#F3EFE7`
- Stone / surface: `#E7E0D4`
- Ink / primary text: `#25231F`
- Sage / secondary accent: `#85816B`
- Brass / single highlight: `#B18B5E`
- Display type: Cormorant Garamond (Latin + Cyrillic)
- Interface type: Manrope (Latin + Cyrillic)

Tokens are centralized in `src/app/globals.css` under `:root` as `--atelier-*`; Tailwind theme colors are aligned to the same palette.

## Motion

- Editorial entrance for the homepage hero.
- Scroll-linked image depth/parallax and a restrained orbit ring on desktop.
- IntersectionObserver section reveals with a progressive-enhancement fallback: content remains visible if JavaScript is unavailable.
- Product image and control hover/press feedback.
- `prefers-reduced-motion` disables non-essential movement and keeps all content visible.

## Data and backend safety

- `supabase-setup.sql` is preserved byte-for-byte from the supplied project.
- No database tables, migrations, RLS policies, payment handlers, checkout actions, or admin operations were changed for this visual redesign.
- Existing data access and server-side secrets remain in their original code paths.

## Run locally

1. Install Node.js 20.9 or newer.
2. Run `npm ci`.
3. Copy `.env.example` to `.env.local` and fill in the existing Supabase/payment settings from your own provider dashboards. Never commit secret keys.
4. Run `npm run dev` for local preview.
5. Run `npm run typecheck`, `npm test`, and `npm run build` before deploying.

Next.js downloads the selected Google font files at build time and serves them from the application build; visitors do not need to request fonts directly from Google.

## Verification status

The source changes and archive structure were checked. A full TypeScript/build/browser test could not be completed in this environment because dependency installation did not finish. Please use the Vercel deployment checks as the final build verification before promoting this version to production.
