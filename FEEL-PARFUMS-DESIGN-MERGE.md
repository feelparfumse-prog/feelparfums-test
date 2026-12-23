# Feel Parfums — premium design + supplied storefront structure

This package keeps the supplied storefront's page structure, routes, components,
catalogue flow, cart, checkout, wishlist, filters, translations and campaign assets.
The visual design system has been re-skinned to the previously approved Feel Parfums
premium palette: warm ivory, sand, espresso, muted bronze and champagne, with refined
editorial typography and subtle motion.

## Important archive limitation
The uploaded source archive contains 55 files, but does not include a root `package.json`
or several imported project folders (including parts of `src/config`, `src/lib`,
`src/i18n`, `src/components/brand`, and other dependencies referenced by the source).
Therefore this is a design/structure merge of the files supplied, not a complete
standalone runnable Next.js project. Add the missing original project files from the
complete source repository before installing or deploying.

## Main modified file
- `src/app/globals.css` — updated design tokens and visual refinement layer.

All supplied routes, components, image assets and translation files are otherwise retained.
