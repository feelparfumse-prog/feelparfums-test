import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { ContactForm } from "@/components/ui/contact-form";
import { PageHead } from "@/components/ui/page-head";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const locale = (await params).locale as Locale, t = await getTranslations({ locale, namespace: "contact" }); return pageMeta({ locale, path: "/contact", title: t("title"), description: t("text") }); }
export default async function Contact() {
  const [t, c, s] = await Promise.all([getTranslations("contact"), getTranslations("company"), getSettings()]);
  return <><PageHead title={t("title")} text={t("text")} href="/contact" /><div className="wrap grid gap-16 pt-12 pb-28 lg:grid-cols-[1.4fr_1fr] lg:gap-28 lg:pt-24 lg:pb-44"><ContactForm /><section><h2 className="mb-5 text-h3">{t("details")}</h2><dl className="divide-y divide-line border-y border-line text-sm">{(["legalName", "address", "email", "phone", "hours", "enterpriseNumber", "vatNumber"] as const).map((k) => <div key={k} className="grid grid-cols-[10rem_1fr] gap-4 py-3.5"><dt className="text-stone">{c(k)}</dt><dd className="whitespace-pre-line">{s.company[k] || <span className="bg-[#f1e2c4] px-1.5">{t("placeholder")}</span>}</dd></div>)}</dl></section></div></>;
}
