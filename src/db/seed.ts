import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as t from "./schema";
import { BRANDS, CATEGORIES, PRODUCTS, toNotes } from "./catalog";

/** Fills an empty shop with the demonstration catalogue. Returns false if products already exist. */
export const seed = (root: PostgresJsDatabase<typeof t>): Promise<boolean> => root.transaction(async (db) => {
  // The marker keeps deleted demo products from coming back after a restart.
  const done = await db.insert(t.settings).values({ key: "seeded", value: true }).onConflictDoNothing().returning();
  if (!done.length) return false;
  if ((await db.select({ id: t.products.id }).from(t.products).limit(1)).length) return false;
  await db.insert(t.brands).values(BRANDS.map((b) => ({ ...b, isDemo: true }))).onConflictDoNothing();
  await db.insert(t.categories).values(CATEGORIES).onConflictDoNothing();
  const start = Date.UTC(2026, 9, 1);
  await db.insert(t.products).values(PRODUCTS.map((p, i) => ({
    id: p.id, slug: p.slug, name: p.name, brandId: p.brandId, gender: p.gender, concentration: p.concentration, family: p.family, moods: p.moods,
    summary: p.summary, description: p.description, topNotes: toNotes(p.top), heartNotes: toNotes(p.heart), baseNotes: toNotes(p.base),
    images: [1, 2, 3].map((n) => ({ src: `/images/products/${p.slug}-${n}.jpg` })),
    isFeatured: !!p.flags?.includes("featured"), isNew: !!p.flags?.includes("new"), isBestSeller: !!p.flags?.includes("best"), isDemo: true,
    popularity: p.popularity, demoRating: p.demoRating, createdAt: new Date(start + (p.flags?.includes("new") ? 60 + i : i) * 86_400_000),
  })));
  await db.insert(t.variants).values(PRODUCTS.flatMap((p) => p.sizes.map(([ml, price, stock, was]) => ({ id: `${p.id}-${ml}`, productId: p.id, volumeMl: ml, priceCents: price, stock, compareAtCents: was ?? null }))));
  await db.insert(t.productCategories).values(PRODUCTS.flatMap((p) => p.categories.map((categoryId) => ({ productId: p.id, categoryId }))));
  return true;
});
