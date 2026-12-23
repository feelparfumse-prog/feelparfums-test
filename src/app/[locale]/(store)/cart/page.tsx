import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { pageMeta } from "@/lib/seo";
import { CartPage } from "@/components/cart/cart-page";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const locale = (await params).locale as Locale, t = await getTranslations({ locale, namespace: "cart" }); return pageMeta({ locale, path: "/cart", title: t("title"), description: t("title"), noindex: true }); }
export default async function Cart() { const t = await getTranslations("cart"); return <div className="wrap pt-12 pb-28 lg:pt-20 lg:pb-44"><h1 className="mb-10 text-h1 lg:mb-16">{t("title")}</h1><CartPage /></div>; }
