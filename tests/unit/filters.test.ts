import { describe, expect, it } from "vitest";
import { BRANDS, PRODUCTS, toNotes } from "@/db/catalog";
import { facetCounts, filterProducts, fromPrice, parseFilters } from "@/lib/filters";
import type { CatalogProduct } from "@/lib/types";
const all = PRODUCTS.map((p, i) => ({ ...p, brand: BRANDS.find((b) => b.id === p.brandId), categoryIds: p.categories, topNotes: toNotes(p.top), heartNotes: toNotes(p.heart), baseNotes: toNotes(p.base), createdAt: new Date(2026, 1, i + 1), variants: p.sizes.map(([ml, price, stock]) => ({ id: `${p.id}-${ml}`, volumeMl: ml, priceCents: price, stock })) })) as unknown as CatalogProduct[];
const run = (q: Record<string, string>) => filterProducts(all, parseFilters(q));
describe("catalogue", () => {
  it("has 15 unique products, complete in three languages", () => { expect(new Set(all.map((p) => p.id)).size).toBe(15); expect(new Set(all.map((p) => p.slug)).size).toBe(15); for (const p of all) for (const l of ["nl", "fr", "en"] as const) { expect(p.summary[l].length).toBeGreaterThan(10); expect(p.description[l].length).toBeGreaterThan(80); expect(p.topNotes[l].length).toBeGreaterThan(0); } });
});
describe("filters", () => {
  it("combines facets with AND and options with OR", () => { const r = run({ gender: "men,unisex", concentration: "extrait" }); expect(r.length).toBeGreaterThan(0); for (const p of r) { expect(["men", "unisex"]).toContain(p.gender); expect(p.concentration).toBe("extrait"); } });
  it("filters by price on any size", () => { for (const p of run({ min: "60", max: "80" })) expect(p.variants.some((v) => v.priceCents >= 6000 && v.priceCents <= 8000)).toBe(true); });
  it("ignores nonsense in the address bar", () => { expect(run({ gender: "robots", min: "abc", sort: "constructor" })).toHaveLength(15); });
  it("sorts by price in both directions", () => { const a = run({ sort: "price-asc" }).map(fromPrice), d = run({ sort: "price-desc" }).map(fromPrice); expect(a).toEqual([...a].sort((x, y) => x - y)); expect(d).toEqual([...d].sort((x, y) => y - x)); });
  it("counts match what a click delivers", () => { const f = parseFilters({ gender: "women" }), c = facetCounts(all, f); for (const [v, n] of Object.entries(c.family)) expect(filterProducts(all, { ...f, family: [v] })).toHaveLength(n); });
});
describe("search", () => {
  it("ignores accents and case", () => expect(run({ q: "minerale" })[0]?.slug).toBe("rose-minerale"));
  it("finds notes in any language, whole words first", () => { expect(run({ q: "vijg" })[0]?.slug).toBe("figue-dombre"); expect(run({ q: "safran" })[0]?.slug).toBe("ambre-safran"); expect(run({ q: "roos" })[0]?.slug).not.toBe("soie-blanche"); });
  it("requires every word", () => { expect(run({ q: "halvorn vetiver" }).map((p) => p.slug)).toContain("cold-vetiver"); expect(run({ q: "zilt pannenkoek" })).toHaveLength(0); });
});
