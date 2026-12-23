import { getTranslations } from "next-intl/server";
import { getProducts, toCard } from "@/lib/catalog";
import { filterProducts, parseFilters } from "@/lib/filters";
import { localeSchema } from "@/lib/validation";
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams, locale = localeSchema.catch("nl").parse(u.get("locale")), t = await getTranslations({ locale, namespace: "facets" });
  const f = parseFilters({ q: u.get("q") ?? "" }); if (!f.q) return Response.json({ total: 0, items: [] });
  const hits = filterProducts(await getProducts(), f);
  return Response.json({ total: hits.length, items: hits.slice(0, 4).map((p) => toCard(p, t(`concentration.${p.concentration}`))) });
}
