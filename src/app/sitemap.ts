import type { MetadataRoute } from "next";
import { DEFAULT_LOCALE } from "@/config/site";
import { getCategories, getProducts } from "@/lib/catalog";
import { INFO_PAGES } from "@/lib/pages";
import { abs, localized } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [s, products, cats] = await Promise.all([getSettings(), getProducts(), getCategories()]);
  const paths: { path: string; priority: number; images?: string[] }[] = [
    { path: "/", priority: 1 }, { path: "/shop", priority: 0.9 }, ...["women", "men", "unisex", "new-arrivals", "best-sellers", ...cats.map((c) => c.id)].map((c) => ({ path: `/collections/${c}`, priority: 0.8 })),
    ...products.map((p) => ({ path: `/product/${p.slug}`, priority: 0.7, images: p.images.map((i) => abs(i.src)) })), ...["about", "contact", "faq", ...INFO_PAGES].map((p) => ({ path: `/${p}`, priority: 0.3 })),
  ];
  return paths.flatMap(({ path, priority, images }) => s.languages.map((l) => ({ url: localized(l, path), priority, images, alternates: { languages: { ...Object.fromEntries(s.languages.map((x) => [`${x}-BE`, localized(x, path)])), "x-default": localized(DEFAULT_LOCALE, path) } } })));
}
