import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { SITE, type Locale } from "@/config/site";
import { getDb } from "@/db/client";
import { reviews as reviewTable } from "@/db/schema";
import { Link } from "@/i18n/navigation";
import { getProduct, getProducts, imageAlt, related, toCard } from "@/lib/catalog";
import { date, money } from "@/lib/format";
import { abs, localized, pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { BuyBox } from "@/components/product/buy-box";
import { Gallery } from "@/components/product/gallery";
import { ProductCard } from "@/components/product/product-card";
import { ReviewForm } from "@/components/product/review-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ChevronIcon } from "@/components/ui/icons";
import { JsonLd } from "@/components/ui/json-ld";

type Props = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: l, slug } = await params, locale = l as Locale, p = await getProduct(slug); if (!p) return {};
  const f = await getTranslations({ locale, namespace: "facets" });
  return pageMeta({ locale, path: `/product/${slug}`, title: `${p.name}, ${p.brand.name}`, description: `${p.summary[locale]} ${f(`concentration.${p.concentration}`)}.`, image: p.images[0]?.src });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params, p = await getProduct(slug); if (!p) notFound();
  const [t, f, r, common, n, all, s, locale, db] = await Promise.all([getTranslations("product"), getTranslations("facets"), getTranslations("reviews"), getTranslations("common"), getTranslations("home"), getProducts(), getSettings(), getLocale(), getDb()]);
  const reviews = await db.select().from(reviewTable).where(and(eq(reviewTable.productId, p.id), eq(reviewTable.approved, true))).orderBy(desc(reviewTable.createdAt)).limit(50);
  const type = f(`concentration.${p.concentration}`), be = s.shippingZones.find((z) => z.countries.includes("BE")), std = be?.methods.find((m) => m.id === "standard") ?? be?.methods[0];
  const images = p.images.length ? p.images.map((im, i) => ({ src: im.src, alt: imageAlt(p, i, locale) + (i ? ` (${i + 1})` : "") })) : [{ src: "/brand/monogram.svg", alt: p.name }];
  const stages = [{ k: "top", time: t("topTime"), notes: p.topNotes[locale], w: "lg:flex-[2]" }, { k: "heart", time: t("heartTime"), notes: p.heartNotes[locale], w: "lg:flex-[3]" }, { k: "base", time: t("baseTime"), notes: p.baseNotes[locale], w: "lg:flex-[4]" }] as const;
  const facts: [string, React.ReactNode][] = [
    [t("brand"), <Link key="b" href={`/shop?brand=${p.brandId}`} className="link">{p.brand.name}</Link>], [f("concentration.label"), type], [f("family.label"), f(`family.${p.family}`)], [f("gender.label"), f(`gender.${p.gender}`)],
    [f("mood.label"), p.moods.map((m) => f(`mood.${m}`)).join(", ")], [t("sku"), p.id], [t("ingredients"), p.ingredients || (p.isDemo ? t("ingredientsTodo") : "")], [t("responsible"), p.responsiblePerson || (p.isDemo ? t("responsibleTodo") : "")],
  ];
  const acc = "group border-b border-line", sum = "flex min-h-16 items-center justify-between font-serif text-xl", chev = <ChevronIcon className="transition-transform duration-300 group-open:rotate-180" />;
  return (
    <>
      <JsonLd data={{ "@type": "Product", name: p.name, description: p.description[locale], sku: p.id, image: p.images.map((i) => abs(i.src)), brand: { "@type": "Brand", name: p.brand.name }, category: type,
        // Only genuine, approved reviews reach search engines. The demo score never does.
        ...(reviews.length ? { aggregateRating: { "@type": "AggregateRating", ratingValue: (reviews.reduce((a, x) => a + x.rating, 0) / reviews.length).toFixed(1), reviewCount: reviews.length } } : {}),
        offers: p.variants.map((v) => ({ "@type": "Offer", sku: v.id, name: `${v.volumeMl} ml`, price: (v.priceCents / 100).toFixed(2), priceCurrency: "EUR", availability: `https://schema.org/${v.stock > 0 ? "InStock" : "OutOfStock"}`, itemCondition: "https://schema.org/NewCondition", url: localized(locale, `/product/${p.slug}`), seller: { "@type": "Organization", name: SITE.name } })) }} />
      <div className="lg:grid lg:grid-cols-[1.38fr_1fr]">
        <Gallery name={p.name} images={images} />
        <div className="px-5 pt-7 pb-16 md:px-10 lg:sticky lg:top-20 lg:self-start lg:pt-9 lg:pb-14 xl:pr-14 xl:pl-16"><div className="lg:max-w-lg">
          <div className="max-lg:hidden"><Breadcrumbs items={[{ name: n(p.gender), href: `/collections/${p.gender}` }, { name: p.name, href: `/product/${p.slug}` }]} /></div>
          <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-stone lg:mt-12"><Link href={`/shop?brand=${p.brandId}`} className="link-quiet">{p.brand.name}</Link>{p.isDemo && <span className="border border-line px-2 py-0.5 text-xs">{common("demoTag")}</span>}</p>
          <h1 className="display mt-3 text-[clamp(3.5rem,5.6vw,6.25rem)] leading-[.86]">{p.name}</h1>
          <p className="mt-5 text-stone">{type}</p>
          <p className="mt-6 max-w-md font-serif text-[1.625rem] leading-[1.2] italic">{p.summary[locale]}</p>
          <div className="mt-9"><BuyBox productId={p.id} name={p.name} variants={p.variants} /></div>
          <div className="mt-10 border-t border-line">
            <details className={acc}><summary className={sum}>{t("details")}{chev}</summary><dl className="space-y-2.5 pb-7 text-sm">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="grid grid-cols-[9rem_1fr] gap-4"><dt className="text-stone">{k}</dt><dd>{v}</dd></div>)}</dl></details>
            <details className={acc}><summary className={sum}>{t("deliveryTitle")}{chev}</summary><p className="pb-7 text-sm text-stone">{std && be && t("delivery", { price: money(std.priceCents, locale), free: be.freeFromCents === null ? "–" : money(be.freeFromCents, locale), min: std.minDays, max: std.maxDays })} <Link href="/shipping" className="underline underline-offset-4">{t("deliveryLink")}</Link></p></details>
            <details className={acc}><summary className={sum}>{t("returnsTitle")}{chev}</summary><p className="pb-7 text-sm text-stone">{t("returns", { days: s.returnDays })} <Link href="/returns" className="underline underline-offset-4">{t("returnsLink")}</Link></p></details>
          </div>
        </div></div>
      </div>

      <section className="wrap grid gap-8 py-22 lg:grid-cols-12 lg:gap-x-6 lg:py-44" aria-labelledby="about"><h2 id="about" className="font-serif text-title lg:col-span-3 lg:pt-3">{t("about")}</h2><p className="lift font-serif text-[clamp(1.75rem,1.2rem+2.1vw,3.25rem)] leading-[1.12] tracking-[-.01em] lg:col-span-9">{p.description[locale]}</p></section>

      {/* Time runs down the page; each stage is as tall as it is long-lasting. */}
      <section className="bg-beige lg:grid lg:grid-cols-2" aria-labelledby="notes">
        <div className="relative aspect-[5/4] overflow-hidden lg:aspect-auto lg:min-h-[58rem]"><Image src={images.at(-1)!.src} alt="" fill sizes="(min-width: 64rem) 50vw, 100vw" className="drift object-cover" /></div>
        <div className="flex flex-col px-5 pt-14 pb-20 md:px-10 lg:py-24 lg:pl-20 xl:pr-14 xl:pl-28"><h2 id="notes" className="max-w-lg text-h2">{t("notesTitle")}</h2><p className="mt-5 max-w-sm">{t("notesText")}</p>
          <ol className="mt-14 flex flex-1 flex-col lg:mt-20">{stages.map((x) => <li key={x.k} className={`relative border-l border-charcoal pb-12 pl-8 last:pb-0 lg:pl-12 ${x.w}`}><span aria-hidden="true" className="absolute top-1.5 -left-[5px] size-[9px] rounded-full bg-charcoal" /><h3 className="font-sans text-sm font-medium">{t(x.k)}</h3><p className="text-sm">{x.time}</p><p className="display mt-3 font-serif text-[clamp(2.125rem,3.2vw,3.5rem)] leading-[1.02]">{x.notes.map((y, i) => <span key={y} className="block">{y}{i < x.notes.length - 1 && <span className="sr-only">, </span>}</span>)}</p></li>)}</ol>
        </div>
      </section>

      <section className="wrap section" aria-labelledby="reviews"><div className="grid gap-10 lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-5"><h2 id="reviews" className="text-h2">{r("title")}</h2>{p.demoRating !== null && p.isDemo && !reviews.length && <p className="mt-6 inline-block border border-dashed border-[#a79c8c] px-3 py-1.5 text-xs text-stone">{t("demoRating", { rating: new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).format(p.demoRating) })}</p>}<p className="mt-6 max-w-xs text-sm text-stone">{r("policy")}</p></div>
        <div className="lg:col-span-7">{reviews.length ? <ul className="divide-y divide-line border-y border-line">{reviews.map((x) => <li key={x.id} className="py-9"><p className="text-sm font-medium">{r("stars", { n: x.rating })}</p><p className="mt-3 font-serif text-h3">{x.body}</p><p className="mt-4 text-xs text-stone">{x.author}, {date(x.createdAt, locale)}. {r("verified")}</p></li>)}</ul> : <p className="max-w-2xl font-serif text-h3">{r("none", { name: p.name })}</p>}<ReviewForm productId={p.id} /></div>
      </div></section>

      <section className="wrap pb-28 lg:pb-44" aria-labelledby="related"><h2 id="related" className="lift mb-12 text-h2 lg:mb-16">{t("related")}</h2><div className="grid grid-cols-2 gap-x-3 gap-y-11 md:gap-x-5 lg:grid-cols-4">{related(p, all).map((x) => <ProductCard key={x.id} p={toCard(x, f(`concentration.${x.concentration}`))} sizes="(min-width: 64rem) 24vw, 50vw" />)}</div></section>
    </>
  );
}
