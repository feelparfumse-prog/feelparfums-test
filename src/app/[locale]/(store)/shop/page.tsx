import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { pageMeta } from "@/lib/seo";
import { Listing } from "@/components/shop/listing";
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale, t = await getTranslations({ locale, namespace: "shop" });
  // Filter combinations stay out of the index; their canonical is the full shop.
  return pageMeta({ locale, path: "/shop", title: t("title"), description: t("intro"), noindex: Object.keys(await searchParams).length > 0 });
}
export default async function Shop({ searchParams }: Props) { const t = await getTranslations("shop"); return <Listing params={await searchParams} title={t("title")} intro={t("intro")} crumbs={[{ name: t("title"), href: "/shop" }]} />; }
