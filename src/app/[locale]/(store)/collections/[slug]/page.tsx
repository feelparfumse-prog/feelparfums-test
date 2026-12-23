import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { getCategories } from "@/lib/catalog";
import type { Facet } from "@/lib/filters";
import { pageMeta } from "@/lib/seo";
import type { CatalogProduct } from "@/lib/types";
import { Listing } from "@/components/shop/listing";

type Collection = { title: string; intro: string; scope: (p: CatalogProduct) => boolean; hide: Facet[] };
/** Fixed collections first, then every category created in the admin. */
const resolve = cache(async (slug: string, locale: Locale): Promise<Collection | null> => {
  const [t, h] = await Promise.all([getTranslations({ locale, namespace: "shop" }), getTranslations({ locale, namespace: "home" })]);
  if (slug === "women") return { title: h("women"), intro: t("introWomen"), scope: (p) => p.gender === "women", hide: ["gender"] };
  if (slug === "men") return { title: h("men"), intro: t("introMen"), scope: (p) => p.gender === "men", hide: ["gender"] };
  if (slug === "unisex") return { title: h("unisex"), intro: t("introUnisex"), scope: (p) => p.gender === "unisex", hide: ["gender"] };
  if (slug === "new-arrivals") return { title: t("titleNew"), intro: t("introNew"), scope: (p) => p.isNew, hide: [] };
  if (slug === "best-sellers") return { title: t("titleBest"), intro: t("introBest"), scope: (p) => p.isBestSeller, hide: [] };
  const c = (await getCategories()).find((x) => x.id === slug);
  return c ? { title: c.name[locale], intro: c.description[locale], scope: (p) => p.categoryIds.includes(c.id), hide: ["category"] } : null;
});
type Props = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale, slug } = await params, c = await resolve(slug, locale as Locale); if (!c) return {};
  return pageMeta({ locale: locale as Locale, path: `/collections/${slug}`, title: c.title, description: c.intro, noindex: Object.keys(await searchParams).length > 0 });
}
export default async function CollectionPage({ params, searchParams }: Props) {
  const { locale, slug } = await params, c = await resolve(slug, locale as Locale); if (!c) notFound();
  return <Listing params={await searchParams} title={c.title} intro={c.intro} scope={c.scope} hide={c.hide} crumbs={[{ name: c.title, href: `/collections/${slug}` }]} />;
}
