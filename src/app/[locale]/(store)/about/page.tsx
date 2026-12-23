import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { pageMeta } from "@/lib/seo";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const locale = (await params).locale as Locale, t = await getTranslations({ locale, namespace: "about" }); return pageMeta({ locale, path: "/about", title: t("title"), description: t("lead"), image: "/images/campaign/collection.jpg" }); }
export default async function About() {
  const t = await getTranslations("about");
  return (
    <article>
      <header className="wrap grid gap-8 pt-14 pb-14 lg:grid-cols-12 lg:pt-28 lg:pb-24"><h1 className="text-title lg:col-span-3 lg:pt-3">{t("title")}</h1><p className="font-serif text-[clamp(2.25rem,1.5rem+3vw,4.5rem)] leading-[1.04] lg:col-span-9">{t("lead")}</p></header>
      <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/9] lg:aspect-[2/1]"><Image src="/images/campaign/collection.jpg" alt={t("alt")} fill sizes="100vw" quality={82} loading="eager" className="drift object-cover" /></div>
      <div className="wrap section grid gap-10 lg:grid-cols-12"><p className="font-serif text-h2 italic lg:col-span-5">{t("quote")}</p><div className="space-y-5 text-lg lg:col-span-5 lg:col-start-8"><p>{t("p1")}</p><p>{t("p2")}</p></div></div>
      <section className="section bg-beige"><div className="wrap grid gap-10 lg:grid-cols-12"><h2 className="text-h2 lg:col-span-5">{t("howTitle")}</h2><div className="divide-y divide-charcoal/25 border-y border-charcoal/25 lg:col-span-6 lg:col-start-7">{(["how1", "how2", "how3"] as const).map((k) => <p key={k} className="py-7 font-serif text-title">{t(k)}</p>)}</div></div></section>
      <div className="wrap section"><Link href="/shop" className="btn">{t("cta")}</Link><p className="mt-10 max-w-md border-l-2 border-champagne pl-4 text-xs text-stone">{t("note")}</p></div>
    </article>
  );
}
