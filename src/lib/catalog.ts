import "server-only";
import { cache } from "react";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { brands, categories, products } from "@/db/schema";
import type { Locale } from "@/config/site";
import { fromPrice } from "./filters";
import type { CardProduct, CatalogProduct } from "./types";

const shape = <T extends { variants: CatalogProduct["variants"]; categories: { categoryId: string }[] }>({ categories: c, ...p }: T) => ({
  ...p, variants: [...p.variants].sort((a, b) => a.volumeMl - b.volumeMl), categoryIds: c.map((x) => x.categoryId),
});
const WITH = { brand: true, variants: true, categories: true } as const;

/** Published products that can be shown (at least one size). Deduplicated per request. */
export const getProducts = cache(async (): Promise<CatalogProduct[]> => {
  const db = await getDb();
  return (await db.query.products.findMany({ where: eq(products.isPublished, true), with: WITH })).map(shape).filter((p) => p.variants.length);
});
export const getAllProducts = cache(async (): Promise<CatalogProduct[]> => {
  const db = await getDb();
  return (await db.query.products.findMany({ with: WITH, orderBy: asc(products.id) })).map(shape);
});
export const getProduct = cache(async (slug: string) => (await getProducts()).find((p) => p.slug === slug) ?? null);
export const getCategories = cache(async () => (await getDb()).select().from(categories).orderBy(asc(categories.sort)));
export const getBrands = cache(async () => (await getDb()).select().from(brands).orderBy(asc(brands.name)));

const FALLBACK = "/brand/monogram.svg";
export function toCard(p: CatalogProduct, type: string): CardProduct {
  const from = fromPrice(p), cheapest = p.variants.find((v) => v.priceCents === from)!, inStock = p.variants.find((v) => v.stock > 0);
  return {
    id: p.id, slug: p.slug, name: p.name, brand: p.brand.name, image: p.images[0]?.src ?? FALLBACK, hoverImage: p.images[1]?.src ?? null, type,
    fromCents: from, compareAtCents: cheapest.compareAtCents, multiple: p.variants.length > 1, isNew: p.isNew, soldOut: !inStock,
    quick: inStock ? { variantId: inStock.id, volumeMl: inStock.volumeMl } : null,
  };
}
export const imageAlt = (p: CatalogProduct, i: number, locale: Locale) => p.images[i]?.alt?.[locale] || `${p.name}, ${p.brand.name}`;

/** Same mood, family or gender, most similar first. */
export function related(p: CatalogProduct, all: CatalogProduct[], n = 4): CatalogProduct[] {
  const score = (o: CatalogProduct) => (o.family === p.family ? 3 : 0) + o.moods.filter((m) => p.moods.includes(m)).length * 2 + (o.gender === p.gender ? 2 : o.gender === "unisex" ? 1 : 0) + o.popularity / 200;
  return all.filter((o) => o.id !== p.id).sort((a, b) => score(b) - score(a)).slice(0, n);
}
