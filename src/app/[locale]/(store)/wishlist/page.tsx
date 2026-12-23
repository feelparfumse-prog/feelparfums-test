import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { pageMeta } from "@/lib/seo";
import { WishlistView } from "@/components/product/wishlist-view";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const locale = (await params).locale as Locale, t = await getTranslations({ locale, namespace: "wishlist" }); return pageMeta({ locale, path: "/wishlist", title: t("title"), description: t("note"), noindex: true }); }
export default async function Wishlist() { const t = await getTranslations("wishlist"); return <div className="wrap pt-12 pb-28 lg:pt-20 lg:pb-44"><h1 className="text-h1">{t("title")}</h1><p className="mt-4 mb-12 text-sm text-stone">{t("note")}</p><WishlistView /></div>; }
