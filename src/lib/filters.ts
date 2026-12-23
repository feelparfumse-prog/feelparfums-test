/** Catalogue filtering, search and sorting. Pure functions, covered by unit tests. */
import { CONCENTRATIONS, FAMILIES, GENDERS, MOODS } from "@/config/commerce";
import { LOCALES } from "@/config/site";
import type { CatalogProduct } from "./types";

export const SORTS = ["popular", "newest", "price-asc", "price-desc"] as const;
export type Sort = (typeof SORTS)[number];
export const FACETS = ["gender", "category", "brand", "family", "concentration", "mood"] as const;
export type Facet = (typeof FACETS)[number];
export type Filters = Record<Facet, string[]> & { q: string; min: number | null; max: number | null; sort: Sort };
type Params = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) => [...new Set((Array.isArray(v) ? v : [v ?? ""]).flatMap((x) => x.split(",")).map((x) => x.trim()).filter(Boolean))];
const euro = (v: string | string[] | undefined) => { const n = Number(Array.isArray(v) ? v[0] : v); return v && Number.isFinite(n) && n >= 0 ? n : null; };

export function parseFilters(p: Params): Filters {
  const sort = Array.isArray(p.sort) ? p.sort[0] : p.sort;
  const known = (v: string[], ok: readonly string[]) => v.filter((x) => ok.includes(x));
  return {
    gender: known(list(p.gender), GENDERS), category: list(p.category), brand: list(p.brand), family: known(list(p.family), FAMILIES),
    concentration: known(list(p.concentration), CONCENTRATIONS), mood: known(list(p.mood), MOODS),
    q: String((Array.isArray(p.q) ? p.q[0] : p.q) ?? "").trim().slice(0, 80), min: euro(p.min), max: euro(p.max),
    sort: SORTS.includes(sort as Sort) ? (sort as Sort) : "popular",
  };
}

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f’']/g, "").toLowerCase();
export const fromPrice = (p: CatalogProduct) => Math.min(...p.variants.map((v) => v.priceCents));

/** Searches name, brand, notes and family across all languages, ignoring accents. Every word must match. */
export function searchScore(p: CatalogProduct, q: string): number {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const name = fold(p.name), brand = fold(p.brand.name);
  const rest = fold([p.family, p.concentration, ...LOCALES.flatMap((l) => [p.summary[l], ...p.topNotes[l], ...p.heartNotes[l], ...p.baseNotes[l]])].join(" "));
  let score = 0;
  for (const w of words) {
    if (name.startsWith(w)) score += 10; else if (name.includes(w)) score += 7; else if (brand.includes(w)) score += 5; else if (rest.split(/[^a-z0-9]+/).includes(w)) score += 4; else if (rest.includes(w)) score += 1; else return 0;
  }
  return score;
}

const values = (p: CatalogProduct, f: Facet): string[] =>
  f === "gender" ? [p.gender] : f === "category" ? p.categoryIds : f === "brand" ? [p.brand.id] : f === "family" ? [p.family] : f === "concentration" ? [p.concentration] : p.moods;

function matches(p: CatalogProduct, f: Filters, skip?: Facet): boolean {
  for (const k of FACETS) if (k !== skip && f[k].length && !values(p, k).some((v) => f[k].includes(v))) return false;
  if (f.min !== null || f.max !== null) {
    const ok = p.variants.some((v) => (f.min === null || v.priceCents >= f.min * 100) && (f.max === null || v.priceCents <= f.max * 100));
    if (!ok) return false;
  }
  return !f.q || searchScore(p, f.q) > 0;
}

export function filterProducts(all: CatalogProduct[], f: Filters): CatalogProduct[] {
  const out = all.filter((p) => matches(p, f));
  const by: Record<Sort, (a: CatalogProduct, b: CatalogProduct) => number> = {
    popular: (a, b) => (f.q ? searchScore(b, f.q) - searchScore(a, f.q) : 0) || b.popularity - a.popularity,
    newest: (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    "price-asc": (a, b) => fromPrice(a) - fromPrice(b),
    "price-desc": (a, b) => fromPrice(b) - fromPrice(a),
  };
  return out.sort(by[f.sort]);
}

/** How many products each option would show, given the other active filters. */
export function facetCounts(all: CatalogProduct[], f: Filters): Record<Facet, Record<string, number>> {
  const out = {} as Record<Facet, Record<string, number>>;
  for (const k of FACETS) {
    out[k] = {};
    for (const p of all) if (matches(p, f, k)) for (const v of values(p, k)) out[k][v] = (out[k][v] ?? 0) + 1;
  }
  return out;
}
export const activeCount = (f: Filters) => FACETS.reduce((n, k) => n + f[k].length, 0) + (f.min !== null || f.max !== null ? 1 : 0);
