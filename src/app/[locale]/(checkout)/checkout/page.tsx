import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { getUser } from "@/lib/auth";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { getPaymentProvider, PAYMENT_METHODS } from "@/payments";
import { Checkout } from "@/components/checkout/checkout";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const locale = (await params).locale as Locale, t = await getTranslations({ locale, namespace: "checkout" }); return pageMeta({ locale, path: "/checkout", title: t("title"), description: t("title"), noindex: true }); }
export default async function CheckoutPage() {
  const [t, s, user] = await Promise.all([getTranslations("checkout"), getSettings(), getUser()]), p = getPaymentProvider();
  return <><h1 className="mb-10 text-h1">{t("title")}</h1><Checkout provider={p && { name: p.id === "stripe" ? "Stripe" : "Mollie", test: p.testMode }} returnDays={s.returnDays} methods={PAYMENT_METHODS} initial={{ name: user?.name ?? "", email: user?.email ?? "" }} /></>;
}
