import type { brands, products, variants } from "@/db/schema";
export type Variant = typeof variants.$inferSelect;
export type Brand = typeof brands.$inferSelect;
export type CatalogProduct = typeof products.$inferSelect & { brand: Brand; variants: Variant[]; categoryIds: string[] };

/** What a product card needs in the browser: nothing more. */
export type CardProduct = {
  id: string; slug: string; name: string; brand: string; image: string; hoverImage: string | null; type: string; fromCents: number; compareAtCents: number | null;
  multiple: boolean; isNew: boolean; soldOut: boolean; quick: { variantId: string; volumeMl: number } | null;
};
export type QuoteLine = { variantId: string; slug: string; name: string; brand: string; image: string; volumeMl: number; unitCents: number; quantity: number; stock: number; lineCents: number };
export type Quote = {
  lines: QuoteLine[]; removed: string[]; adjusted: string[]; subtotalCents: number; shippingCents: number; vatRate: number; vatCents: number; totalCents: number;
  methods: { id: string; costCents: number; minDays: number; maxDays: number }[]; methodId: string | null; freeFromCents: number | null; toFreeCents: number;
  suggestions: CardProduct[];
};
