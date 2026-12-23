import type { Metadata } from "next";
import Image, { getImageProps } from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { MOODS, type Mood } from "@/config/commerce";
import { SITE, type Locale } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { getCategories, getProducts, toCard } from "@/lib/catalog";
import { money } from "@/lib/format";
import { abs, pageMeta } from "@/lib/seo";
import type { CardProduct, CatalogProduct } from "@/lib/types";
import { FeelFinder } from "@/components/home/feel-finder";
import { Carousel } from "@/components/home/carousel";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { ProductCard } from "@/components/product/product-card";
import { QuickAdd } from "@/components/product/quick-add";
import { JsonLd } from "@/components/ui/json-ld";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = (await params).locale as Locale, t = await getTranslations({ locale, namespace: "meta" });
  return pageMeta({ locale, path: "/", title: t("titleDefault"), description: t("description"), absoluteTitle: true });
}
/** Wall colour of each room, taken from its photograph, and whether text on it is light. */
const ROOMS: Record<Mood, { colour: string; dark: boolean }> = { tender: { colour: "#cfc4b8", dark: false }, bright: { colour: "#e2d6bd", dark: false }, calm: { colour: "#cbc9c3", dark: false }, nostalgic: { colour: "#5b5d44", dark: true }, bold: { colour: "#70471f", dark: true }, mysterious: { colour: "#4a2f31", dark: true } };
const HERO_PRODUCT = "rose-minerale"; // the bottle in the campaign photograph

/** A responsive <picture> pair: wide for landscape screens, a separate tall photograph for phones. */
function stage(file: (name: "hero" | "hero-mobile") => string, eager: boolean) {
  const common = { alt: "", sizes: "100vw", quality: 82, loading: "eager", ...(eager ? { fetchPriority: "high" as const } : {}) } as const;
  return { wide: getImageProps({ src: file("hero"), width: 2400, height: 1200, ...common }).props, tall: getImageProps({ src: file("hero-mobile"), width: 1080, height: 2000, ...common }).props };
}

export default async function Home() {
  const [t, f, p, shop, about, all, locale, cats] = await Promise.all([getTranslations("home"), getTranslations("facets"), getTranslations("product"), getTranslations("shop"), getTranslations("about"), getProducts(), getLocale(), getCategories()]);
  const niche = cats.find((c) => c.id === "niche")?.description[locale] ?? "";
  const card = (x: CatalogProduct) => toCard(x, f(`concentration.${x.concentration}`));
  const price = (x: CardProduct) => (x.multiple ? p("from", { price: money(x.fromCents, locale) }) : money(x.fromCents, locale));
  const best = all.filter((x) => x.isBestSeller).sort((a, b) => b.popularity - a.popularity).slice(0, 5), lead = best[0], leadCard = lead && card(lead);
  const fresh = all.filter((x) => x.isNew).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 8).map(card);
  const extraits = all.filter((x) => x.concentration === "extrait").sort((a, b) => b.popularity - a.popularity).slice(0, 3);
  const count = (fn: (x: CatalogProduct) => boolean) => all.filter(fn).length, star = all.find((x) => x.slug === HERO_PRODUCT);

  const back = stage((n) => `/images/campaign/${n}-stage.jpg`, true), front = stage((n) => `/images/campaign/${n}-stage-front.webp`, false);
  // The last word of the headline is set as large as the screen allows, whatever the language.
  const words = t("heroTitle").split(" "), last = words.pop()!;
  const cover = "h-full w-full object-cover object-[50%_100%]";

  return (
    <>
      <JsonLd data={{ "@type": "OnlineStore", name: SITE.name, slogan: SITE.slogan, url: SITE.url, logo: abs("/brand/icon-512.png") }} />

      {/* Hero: wall, word, bottle. Three planes, one photograph. */}
      <section className="relative isolate h-[calc(100svh-2.5rem)] max-h-[60rem] min-h-140 overflow-hidden bg-[#d3c0a6] md:h-[clamp(44vw,calc(100svh-2.5rem),64vw)] md:max-h-none md:min-h-144">
        <picture className="absolute inset-0 -z-30"><source media="(min-width: 48rem)" srcSet={back.wide.srcSet} sizes="100vw" /><source srcSet={back.tall.srcSet} sizes="100vw" /><img {...back.wide} alt={t("heroAlt")} className={cover} /></picture>
        <div className="stage-sink absolute inset-x-0 top-[13%] -z-20 md:top-[calc(5rem+.3vw)]"><div className="stage-word">
          <h1 className="text-center">
            <span className="block text-[clamp(1.375rem,.9rem+1.7vw,2.75rem)] leading-tight tracking-[-.01em]">{words.join(" ")} </span>
            <span className="-mt-[.06em] block leading-[.82] font-light tracking-[-.035em]" style={{ fontSize: `min(${(141 / last.length).toFixed(1)}vw, 46svh)` }}>{last}</span>
          </h1>
        </div></div>
        <picture className="pointer-events-none absolute inset-0 -z-10"><source media="(min-width: 48rem)" srcSet={front.wide.srcSet} sizes="100vw" /><source srcSet={front.tall.srcSet} sizes="100vw" /><img {...front.wide} alt="" className={cover} /></picture>
        <div className="wrap fade flex h-full items-end pb-6 [animation-delay:.6s] md:pb-14"><div className="flex w-full flex-wrap items-end justify-between gap-6">
          <div className="max-md:w-full md:max-w-[17rem] lg:max-w-sm"><p className="mb-5 text-[.9375rem] leading-snug max-md:mx-auto max-md:max-w-80 max-md:text-center lg:text-lg">{t("heroText")}</p><div className="flex flex-wrap items-center gap-x-7 gap-y-1 max-md:justify-center"><Link href="/shop" className="btn max-md:w-full">{t("heroCta")}</Link><Link href="/about" className="py-2.5 text-sm font-medium"><span className="link">{t("heroCta2")}</span></Link></div></div>
          {star && <Link href={`/product/${star.slug}`} aria-label={t("heroShop", { name: star.name })} className="group hidden text-right md:block"><span className="block font-serif text-title"><span className="link-quiet group-hover:[background-size:100%_1px]">{star.name}</span></span><span className="mt-1 block text-sm">{star.brand.name}, {price(card(star))}</span></Link>}
        </div></div>
      </section>

      <FeelFinder title={t("feelTitle")} text={t("feelText")} moods={MOODS.map((m) => ({ id: m, name: f(`mood.${m}`), line: t(`moods.${m}`), cta: t("feelCta", { count: count((x) => x.moods.includes(m)) }), image: `/images/campaign/mood-${m}.jpg`, ...ROOMS[m] }))} />

      {/* Categories: a spread, not a grid */}
      <section aria-labelledby="cats" className="overflow-hidden pt-22 lg:pt-44">
        <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-x-6">
          <Category href="/collections/women" title={t("women")} text={shop("introWomen")} n={count((x) => x.gender === "women")} img="women" sizes="(min-width: 64rem) 58vw, 100vw" ratio="aspect-[4/5] lg:aspect-[1/1.08]" className="max-lg:order-2 lg:col-span-7" caption="px-5 md:px-10 xl:pl-14" />
          <div className="flex flex-col justify-between px-5 max-lg:contents lg:col-span-5 lg:pr-14 lg:pl-10">
            <h2 id="cats" className="lift text-h2 max-lg:px-5 max-lg:pb-10 max-lg:md:px-10">{t("catTitle")}</h2>
            <Category href="/collections/men" title={t("men")} text={shop("introMen")} n={count((x) => x.gender === "men")} img="men" sizes="(min-width: 64rem) 34vw, 75vw" ratio="aspect-[4/5]" className="max-lg:order-3 max-lg:mt-14 max-lg:ml-[22%] lg:mt-40 lg:ml-[12%]" caption="max-lg:pr-5" />
          </div>
        </div>
        <Category href="/collections/unisex" title={t("unisex")} text={shop("introUnisex")} n={count((x) => x.gender === "unisex")} img="unisex" sizes="(min-width: 64rem) 38vw, 75vw" ratio="aspect-[4/5]" className="mt-14 max-lg:mr-[22%] lg:wrap lg:mt-32 lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-6 [&>span:first-child]:lg:col-span-4 [&>span:first-child]:lg:col-start-2 [&>span:last-child]:lg:col-span-5 [&>span:last-child]:lg:col-start-7 [&>span:last-child]:lg:pb-2" caption="px-5 md:px-10 lg:px-0" big />
        <Link href="/collections/niche" className="on-dark group relative mt-20 block overflow-hidden bg-umber text-ivory lg:mt-36">
          <span className="relative block aspect-[4/5] sm:aspect-[16/9] lg:aspect-[11/5]"><Image src="/images/campaign/niche-wide.jpg" alt="" fill sizes="(max-width: 40rem) 180vw, 100vw" className="drift object-cover object-[62%_50%] sm:object-center" /><span className="absolute inset-0 bg-linear-to-t from-umber via-umber/25 to-transparent" /></span>
          <span className="wrap absolute inset-x-0 bottom-0 flex flex-col gap-4 pb-9 lg:flex-row lg:items-end lg:justify-between lg:pb-14"><span className="display font-serif text-h2">{t("niche")}</span><span className="max-w-sm text-[#e2d9cc]">{niche} <span className="link ml-1 whitespace-nowrap text-ivory">{t("viewAll")}</span></span></span>
        </Link>
      </section>

      {/* Best sellers: one presented, four shown */}
      <section className="section" aria-labelledby="best">
        <div className="wrap mb-12 flex items-end justify-between gap-6 lg:mb-16"><div><h2 id="best" className="lift text-h2">{t("bestTitle")}</h2><p className="mt-4 text-sm text-stone">{t("bestText")}</p></div><Link href="/collections/best-sellers" className="link flex-none pb-1 text-sm">{t("viewAll")}</Link></div>
        {lead && leadCard && <div className="grid lg:grid-cols-12 lg:gap-x-6">
          <Link href={`/product/${lead.slug}`} tabIndex={-1} aria-hidden="true" className="unveil relative block aspect-[4/5] overflow-hidden bg-beige lg:col-span-7 lg:aspect-[1/1.02]"><Image src={leadCard.hoverImage ?? leadCard.image} alt="" fill sizes="(min-width: 64rem) 58vw, 100vw" className="drift object-cover" /></Link>
          <div className="flex flex-col justify-center px-5 pt-8 md:px-10 lg:col-span-5 lg:pt-0 lg:pr-14 lg:pl-10 xl:pl-20"><p className="text-sm text-stone">{lead.brand.name}</p><h3 className="display mt-2 text-h2"><Link href={`/product/${lead.slug}`}>{lead.name}</Link></h3><p className="mt-5 max-w-sm font-serif text-title italic">{lead.summary[locale]}</p>
            <dl className="mt-8 max-w-sm divide-y divide-line border-y border-line text-sm">{([["top", lead.topNotes], ["heart", lead.heartNotes], ["base", lead.baseNotes]] as const).map(([k, n]) => <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 py-3"><dt className="text-stone">{p(k)}</dt><dd>{n[locale].join(", ")}</dd></div>)}</dl>
            <div className="mt-8 flex flex-wrap items-center gap-6">{leadCard.quick && <QuickAdd {...leadCard.quick} name={lead.name} look="button" />}<span className="font-serif text-title">{price(leadCard)}</span></div></div>
        </div>}
        <ul className="wrap mt-16 grid grid-cols-2 gap-x-3 gap-y-12 md:gap-x-5 lg:mt-24 lg:grid-cols-4">{best.slice(1).map((x, i) => <li key={x.id} className={i % 2 ? "lg:mt-24" : ""}><ProductCard p={card(x)} sizes="(min-width: 64rem) 24vw, 50vw" /></li>)}</ul>
      </section>

      {/* Editorial */}
      <section className="on-dark relative isolate overflow-hidden bg-umber text-ivory" aria-labelledby="edit">
        <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto lg:w-[78%]"><Image src="/images/campaign/editorial.jpg" alt={t("editAlt")} fill sizes="(min-width: 64rem) 80vw, 140vw" quality={82} className="drift object-cover object-[38%_50%] lg:object-left" /><div className="absolute inset-0 bg-linear-to-t from-umber to-transparent to-45% lg:bg-linear-to-l lg:from-3% lg:to-60%" /></div>
        <div className="wrap relative pb-20 max-lg:-mt-24 lg:flex lg:min-h-[max(52rem,100svh)] lg:flex-col lg:justify-between lg:py-28">
          <h2 id="edit" className="lift text-h2 lg:ml-auto lg:max-w-[60%] lg:text-right lg:text-[clamp(4rem,7.2vw,8rem)] lg:leading-[.9]">{t("editTitle")}</h2>
          <div className="mt-8 lg:ml-auto lg:w-[34%]"><p className="max-w-md text-[#e2d9cc]">{t("editP1")}</p><div className="mt-5"><p className="max-w-md text-[#e2d9cc]">{t("editP2")}</p><Link href="/about" className="btn btn-ghost mt-8">{t("editCta")}</Link></div></div>
        </div>
      </section>

      <Carousel title={t("newTitle")} action={<Link href="/collections/new-arrivals" className="link text-sm">{t("viewAll")}</Link>}>
        {fresh.map((x) => <li key={x.id} className="w-[76vw] flex-none snap-start xs:w-72 lg:w-[30vw] lg:max-w-136"><ProductCard p={x} sizes="(min-width: 64rem) 31vw, 76vw" /></li>)}
      </Carousel>

      {/* Extraits: three cabinets that open */}
      {extraits.length > 0 && <section className="bg-champagne" aria-labelledby="promo">
        <div className="wrap grid gap-6 pt-20 pb-12 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:pt-32 lg:pb-20"><h2 id="promo" className="lift display text-[clamp(3.5rem,1.5rem+9vw,10.5rem)] leading-[.82]">{t("promoTitle")}</h2><div className="lg:justify-self-end"><p className="max-w-sm text-lg leading-snug">{t("promoText")}</p><Link href="/shop?concentration=extrait" className="btn mt-7">{t("promoCta")}</Link></div></div>
        <ul className="no-bar flex snap-x snap-mandatory max-lg:gap-3 max-lg:overflow-x-auto max-lg:scroll-px-5 max-lg:px-5 max-lg:pb-20 md:max-lg:scroll-px-10 md:max-lg:px-10">
          {extraits.map((x) => <li key={x.id} className="group relative h-[34rem] w-[78vw] flex-none snap-start overflow-hidden xs:w-80 lg:h-[max(38rem,84svh)] lg:w-auto lg:flex-1 lg:transition-[flex-grow] lg:duration-[1.1s] lg:ease-silk lg:focus-within:grow-[1.55] lg:hover:grow-[1.55]">
            <Link href={`/product/${x.slug}`} className="on-dark absolute inset-0 text-ivory focus-visible:-outline-offset-8">
              <Image src={x.images[0]?.src ?? "/brand/monogram.svg"} alt="" fill sizes="(min-width: 64rem) 50vw, 80vw" className="object-cover transition-[scale] duration-[1.6s] ease-silk group-hover:scale-[1.03]" /><span className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/15 to-transparent to-75%" />
              <span className="absolute inset-x-6 bottom-6 lg:inset-x-9 lg:bottom-9"><span className="display block font-serif text-[2.75rem] leading-none whitespace-nowrap lg:text-[clamp(2.75rem,4vw,4.25rem)]">{x.name}</span><span className="mt-3 flex items-baseline justify-between gap-4 text-sm"><span>{x.brand.name}</span><span>{price(card(x))}</span></span>
                <span className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-700 ease-silk lg:grid-rows-[0fr] lg:opacity-0 lg:group-focus-within:grid-rows-[1fr] lg:group-focus-within:opacity-100 lg:group-hover:grid-rows-[1fr] lg:group-hover:opacity-100"><span className="overflow-hidden"><span className="block max-w-sm pt-4 font-serif text-xl leading-snug italic">{x.summary[locale]}</span></span></span></span>
            </Link></li>)}
        </ul>
      </section>}

      <NewsletterSection quote={about("quote")} />
    </>
  );
}

function Category({ href, title, text, n, img, sizes, ratio, className, caption, big }: { href: string; title: string; text: string; n: number; img: string; sizes: string; ratio: string; className: string; caption: string; big?: boolean }) {
  return (
    <Link href={href} className={`group block ${className}`}>
      <span className={`unveil relative block overflow-hidden bg-beige ${ratio}`}><Image src={`/images/campaign/${img}.jpg`} alt="" fill sizes={sizes} className="drift object-cover" /></span>
      <span className={`mt-5 block lg:mt-7 ${caption}`}><span className={`font-serif ${big ? "display text-h2" : "text-h3"}`}><span className="link-quiet group-hover:[background-size:100%_1px]">{title}</span><sup className="ml-2 align-super font-sans text-sm tracking-normal text-stone tabular-nums">{n}</sup></span><span className={`mt-2 block max-w-sm text-stone ${big ? "lg:mt-5 lg:text-lg" : "text-sm"}`}>{text}</span></span>
    </Link>
  );
}

async function NewsletterSection({ quote }: { quote: string }) {
  const t = await getTranslations("newsletter");
  return (
    <section className="relative isolate overflow-hidden bg-[#dbd3c8]" aria-labelledby="news"><Image src="/images/campaign/satin.jpg" alt="" fill sizes="(max-width: 48rem) 200vw, 100vw" className="-z-10 object-cover" />
      <div className="wrap grid gap-12 py-24 lg:min-h-[44rem] lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-20 lg:py-32"><div className="lg:flex lg:h-full lg:flex-col lg:justify-between"><p className="mb-10 font-serif text-title italic">{quote}</p><h2 id="news" className="lift display text-[clamp(2.5rem,1.1rem+5.6vw,7.25rem)] leading-[.9]">{t("title")}</h2></div><div className="bg-ivory p-6 md:p-9"><p className="mb-8 font-serif text-title">{t("text")}</p><NewsletterForm id="home" /></div></div>
    </section>
  );
}
