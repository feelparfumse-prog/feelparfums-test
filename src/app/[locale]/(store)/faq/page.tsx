import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { readFaq } from "@/lib/pages";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { ChevronIcon } from "@/components/ui/icons";
import { PageHead } from "@/components/ui/page-head";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const locale = (await params).locale as Locale, t = await getTranslations({ locale, namespace: "faq" }); return pageMeta({ locale, path: "/faq", title: t("title"), description: t("text") }); }
export default async function Faq() {
  const locale = await getLocale(), [t, n, s, items] = await Promise.all([getTranslations("faq"), getTranslations("nav"), getSettings(), readFaq(locale)]);
  return <><PageHead title={t("title")} text={t("text")} href="/faq" /><div className="wrap pt-12 pb-28 lg:pt-20"><div className="max-w-4xl border-t border-line">{items.map((x, i) => <details key={x.q} open={i === 0} className="group border-b border-line"><summary className="flex items-center justify-between gap-6 py-6 font-serif text-title">{x.q}<ChevronIcon className="flex-none transition-transform duration-300 group-open:rotate-180" /></summary><p className="max-w-2xl pb-7 text-stone">{x.a.replace("{days}", String(s.returnDays))}</p></details>)}</div><Link href="/contact" className="btn btn-outline mt-10">{n("contact")}</Link></div></>;
}
