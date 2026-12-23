import { getTranslations } from "next-intl/server";
import { getProducts, toCard } from "@/lib/catalog";
import { localeSchema } from "@/lib/validation";
/** Cards for a list of product ids (wishlist). */
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams, locale = localeSchema.catch("nl").parse(u.get("locale")), t = await getTranslations({ locale, namespace: "facets" });
  const ids = (u.get("ids") ?? "").split(",").slice(0, 100), all = await getProducts();
  return Response.json(ids.flatMap((id) => { const p = all.find((x) => x.id === id); return p ? [toCard(p, t(`concentration.${p.concentration}`))] : []; }));
}
