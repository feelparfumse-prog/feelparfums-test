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
      <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/9] lg:aspect-auto lg:h-[max(34rem,calc(100svh-7.5rem))]"><Image src="/images/campaign/collection.jpg" alt={t("alt")} fill sizes="(max-width: 40rem) 200vw, 100vw" quality={82} loading="eager" fetchPriority="high" className="settle object-cover object-[50%_0%]" /><h1 className="absolute inset-x-0 top-0"><span className="wrap display block pt-8 text-h1 lg:pt-12 lg:text-[clamp(4.5rem,8vw,9.5rem)]">{t("title")}</span></h1></div>
      <p className="wrap lift section font-serif text-[clamp(2rem,1.2rem+3.4vw,5rem)] leading-[1.02] font-light tracking-[-.02em]">{t("lead")}</p>
      <div className="wrap grid gap-10 pb-22 lg:grid-cols-12 lg:items-end lg:gap-x-6 lg:pb-44"><div className="unveil relative aspect-[4/5] overflow-hidden bg-beige max-lg:-mx-5 md:max-lg:-mx-10 lg:col-span-6 lg:-ml-14"><Image src="/images/products/rose-minerale-2.jpg" alt="" fill sizes="(min-width: 64rem) 50vw, 100vw" className="drift object-cover" /></div><div className="space-y-6 text-lg lg:col-span-5 lg:col-start-8 lg:pb-6"><p>{t("p1")}</p><p>{t("p2")}</p></div></div>
      <div className="relative isolate overflow-hidden bg-[#dbd3c8]"><Image src="/images/campaign/satin.jpg" alt="" fill sizes="(max-width: 48rem) 200vw, 100vw" className="-z-10 object-cover" /><p className="wrap display flex min-h-[70svh] items-center py-24 font-serif text-[clamp(3.25rem,1rem+9vw,11rem)] leading-[.88] italic">{t("quote")}</p></div>
      <section className="wrap section grid gap-10 lg:grid-cols-12 lg:gap-x-6"><h2 className="text-h2 lg:col-span-5">{t("howTitle")}</h2><div className="divide-y divide-line border-y border-line lg:col-span-7">{(["how1", "how2", "how3"] as const).map((k) => <p key={k} className="py-8 font-serif text-h3 lg:py-10">{t(k)}</p>)}</div>
        <div className="mt-6 lg:col-span-7 lg:col-start-6"><Link href="/shop" className="btn">{t("cta")}</Link><p className="mt-10 max-w-md border-l-2 border-champagne pl-4 text-xs text-stone">{t("note")}</p></div></section>
    </article>
  );
}
