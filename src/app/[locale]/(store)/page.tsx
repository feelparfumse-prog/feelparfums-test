import type { Metadata } from "next";
import Image, { getImageProps } from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { MOODS } from "@/config/commerce";
import { SITE, type Locale } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { getProducts, toCard } from "@/lib/catalog";
import { money } from "@/lib/format";
import { abs, pageMeta } from "@/lib/seo";
import { FeelFinder } from "@/components/home/feel-finder";
import { Carousel } from "@/components/home/carousel";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { ProductCard } from "@/components/product/product-card";
import { JsonLd } from "@/components/ui/json-ld";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale, t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta({ locale, path: "/", title: t("titleDefault"), description: t("description"), absoluteTitle: true });
}
const MOOD_IMAGE = { tender: "rose-minerale", bright: "limonaia", calm: "zilt", nostalgic: "pineta", bold: "ambre-safran", mysterious: "prune-de-minuit" } as const;

export default async function Home() {
  const [t, f, p, all, locale] = await Promise.all([getTranslations("home"), getTranslations("facets"), getTranslations("product"), getProducts(), getLocale()]);
  const card = (x: (typeof all)[number]) => toCard(x, f(`concentration.${x.concentration}`));
  const best = all.filter((x) => x.isBestSeller).sort((a, b) => b.popularity - a.popularity).slice(0, 5).map(card);
  const fresh = all.filter((x) => x.isNew).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 8).map(card);
  const extraits = all.filter((x) => x.concentration === "extrait").sort((a, b) => b.popularity - a.popularity).slice(0, 3).map(card);
  const count = (fn: (x: (typeof all)[number]) => boolean) => all.filter(fn).length;
  // Art direction: phones get their own portrait photograph, not a crop of the wide one.
  const wide = getImageProps({ src: "/images/campaign/hero.jpg", alt: t("heroAlt"), width: 2240, height: 1260, sizes: "100vw", quality: 82, loading: "eager", fetchPriority: "high" }).props;
  const tall = getImageProps({ src: "/images/campaign/hero-mobile.jpg", alt: "", width: 1080, height: 1620, sizes: "100vw", quality: 82 }).props;
  const cats = [
    { key: "women", href: "/collections/women", img: "women", n: count((x) => x.gender === "women"), cls: "lg:col-span-5", ratio: "aspect-[4/5]", sizes: "(min-width: 64rem) 40vw, 100vw" },
    { key: "men", href: "/collections/men", img: "men", n: count((x) => x.gender === "men"), cls: "lg:col-span-4 lg:col-start-8 lg:mt-52", ratio: "aspect-[4/5]", sizes: "(min-width: 64rem) 32vw, 50vw" },
    { key: "unisex", href: "/collections/unisex", img: "unisex", n: count((x) => x.gender === "unisex"), cls: "lg:col-span-4 lg:col-start-2 lg:self-end", ratio: "aspect-[4/5]", sizes: "(min-width: 64rem) 32vw, 50vw" },
    { key: "niche", href: "/collections/niche", img: "niche", n: count((x) => x.categoryIds.includes("niche")), cls: "lg:col-span-7 lg:col-start-6 lg:-mr-16 lg:[&>span:last-child]:pr-16", ratio: "aspect-[4/5] lg:aspect-[5/4]", sizes: "(min-width: 64rem) 58vw, 100vw" },
  ] as const;

  return (
    <>
      <JsonLd data={{ "@type": "OnlineStore", name: SITE.name, slogan: SITE.slogan, url: SITE.url, logo: abs("/brand/icon-512.png") }} />

      {/* Hero */}
      <section className="luxury-hero relative isolate overflow-hidden bg-[#dccdb7]">
        <picture><source media="(min-width: 48rem)" srcSet={wide.srcSet} sizes="100vw" /><source srcSet={tall.srcSet} sizes="100vw" />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
          <img {...wide} className="luxury-hero-image settle h-[calc(100svh-6.5rem)] min-h-136 w-full object-cover object-[60%_100%] md:h-[clamp(36rem,62vw,max(36rem,calc(100svh-10rem)))] md:max-h-240 md:object-[10%_12%] xl:object-[70%_12%]" /></picture>
        <div className="luxury-hero-content absolute inset-0"><div className="fade wrap flex h-full flex-col justify-between pt-9 pb-7 [animation-delay:.25s] md:justify-center md:pt-0 md:pb-10">
          <div className="max-w-88 md:max-w-[44%]">
            <h1 className="luxury-hero-title text-[clamp(2.5rem,1.4rem+3.5vw,5.75rem)] leading-[.96]">{t("heroTitle")}</h1>
            <p className="mt-4 max-w-80 text-[.9375rem] md:mt-7 md:max-w-sm md:text-lg">{t("heroText")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 md:mt-10 md:max-xl:flex-col md:max-xl:items-start"><Link href="/shop" className="btn max-md:w-full">{t("heroCta")}</Link><Link href="/about" className="py-2 text-sm font-medium max-md:w-full max-md:text-center"><span className="link">{t("heroCta2")}</span></Link></div>
        </div></div>
      </section>

      {/* Start from a feeling */}
      <FeelFinder title={t("feelTitle")} text={t("feelText")} moods={MOODS.map((m) => ({ id: m, name: f(`mood.${m}`), line: t(`moods.${m}`), cta: t("feelCta", { count: count((x) => x.moods.includes(m)) }), image: `/images/products/${MOOD_IMAGE[m]}-3.jpg` }))} />

      {/* Categories */}
      <section className="luxury-reveal wrap overflow-hidden pb-20 lg:pb-34" aria-labelledby="cats">
        <h2 id="cats" className="mb-10 text-h2 lg:mb-14">{t("catTitle")}</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-24">
          {cats.map((c) => (
            <Link key={c.key} href={c.href} className={`group block ${c.key === "women" || c.key === "niche" ? "max-lg:col-span-2" : ""} ${c.cls}`}>
              <span className={`relative block overflow-hidden bg-beige ${c.ratio}`}><Image src={`/images/campaign/${c.img}.jpg`} alt="" fill sizes={c.sizes} className="drift object-cover" /></span>
              <span className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-serif text-title leading-tight lg:text-h3"><span className="link-quiet group-hover:[background-size:100%_1px]">{t(c.key)}</span></span><span className="text-sm text-stone tabular-nums">{c.n}</span></span>
            </Link>
          ))}
        </div>
      </section>

      {/* Best sellers: one lead, four supporting */}
      <section className="luxury-reveal section bg-white" aria-labelledby="best"><div className="wrap">
        <div className="mb-10 flex items-end justify-between gap-6"><div><h2 id="best" className="text-h2">{t("bestTitle")}</h2><p className="mt-3 text-sm text-stone">{t("bestText")}</p></div><Link href="/collections/best-sellers" className="link flex-none text-sm">{t("viewAll")}</Link></div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:grid-rows-2 lg:gap-x-6 lg:gap-y-14">{best.map((x, i) => <div key={x.id} className={i === 0 ? "col-span-2 lg:row-span-2" : ""}><ProductCard p={x} large={i === 0} sizes={i === 0 ? "(min-width: 64rem) 46vw, 100vw" : undefined} /></div>)}</div>
      </div></section>

      {/* Editorial */}
      <section className="luxury-editorial on-dark relative bg-[#120d09] text-ivory" aria-labelledby="edit">
        <div className="relative aspect-[5/4] overflow-hidden lg:absolute lg:inset-y-0 lg:left-0 lg:aspect-auto lg:w-[68%]"><Image src="/images/campaign/editorial.jpg" alt={t("editAlt")} fill sizes="(min-width: 64rem) 68vw, 100vw" quality={82} className="object-cover object-left" /><div className="absolute inset-y-0 right-0 hidden w-1/2 bg-linear-to-r from-transparent to-[#120d09] lg:block" /></div>
        <div className="wrap relative py-16 lg:flex lg:min-h-200 lg:items-center lg:justify-end lg:py-32"><div className="lg:w-[46%]">
          <h2 id="edit" className="text-h2 lg:text-[clamp(3rem,4.6vw,4.75rem)]">{t("editTitle")}</h2>
          <div className="mt-9 max-w-md space-y-5 text-[#e2d9cc]"><p>{t("editP1")}</p><p>{t("editP2")}</p></div>
          <Link href="/about" className="btn btn-light mt-10">{t("editCta")}</Link>
        </div></div>
      </section>

      {/* New arrivals */}
      <Carousel title={t("newTitle")} action={<Link href="/collections/new-arrivals" className="link text-sm">{t("viewAll")}</Link>}>
        {fresh.map((x) => <li key={x.id} className="w-[68vw] flex-none snap-start xs:w-64 lg:w-[23.5rem]"><ProductCard p={x} sizes="(min-width: 64rem) 24rem, 70vw" /></li>)}
      </Carousel>

      {/* The extraits */}
      <section className="luxury-promo bg-champagne" aria-labelledby="promo"><div className="mx-auto grid max-w-[100rem] lg:grid-cols-[1.35fr_1fr]">
        <div className="relative aspect-[7/5] overflow-hidden lg:aspect-auto lg:min-h-176"><Image src="/images/campaign/extraits.jpg" alt={t("promoAlt")} fill sizes="(min-width: 64rem) 58vw, 100vw" className="object-cover" /></div>
        <div className="flex flex-col justify-center px-5 py-14 md:px-10 lg:py-20 xl:px-16"><h2 id="promo" className="text-h2">{t("promoTitle")}</h2><p className="mt-5 max-w-sm">{t("promoText")}</p>
          <ul className="mt-9 border-t border-ink/25">{extraits.map((x) => <li key={x.id} className="border-b border-ink/25"><Link href={`/product/${x.slug}`} className="group flex items-baseline justify-between gap-4 py-4"><span><span className="font-serif text-title"><span className="link-quiet group-hover:[background-size:100%_1px]">{x.name}</span></span><span className="block text-sm">{x.brand}</span></span><span className="text-sm">{x.multiple ? p("from", { price: money(x.fromCents, locale) }) : money(x.fromCents, locale)}</span></Link></li>)}</ul>
          <Link href="/shop?concentration=extrait" className="btn mt-9 self-start">{t("promoCta")}</Link></div>
      </div></section>
      <NewsletterSection />
    </>
  );
}
async function NewsletterSection() {
  const t = await getTranslations("newsletter");
  return <section className="luxury-reveal wrap section grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-24" aria-labelledby="news"><h2 id="news" className="text-[clamp(2.25rem,1.1rem+4.6vw,6rem)] leading-[.98]">{t("title")}</h2><div><p className="mb-8 text-lg">{t("text")}</p><NewsletterForm id="home" /></div></section>;
}
