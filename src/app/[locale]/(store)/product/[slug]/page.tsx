import type { Metadata } from "next";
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
  const stages = [{ k: "top", time: t("topTime"), notes: p.topNotes[locale], w: "lg:flex-[3]" }, { k: "heart", time: t("heartTime"), notes: p.heartNotes[locale], w: "lg:flex-[4]" }, { k: "base", time: t("baseTime"), notes: p.baseNotes[locale], w: "lg:flex-[6]" }] as const;
  const facts: [string, React.ReactNode][] = [
    [t("brand"), <Link key="b" href={`/shop?brand=${p.brandId}`} className="link">{p.brand.name}</Link>], [f("concentration.label"), type], [f("family.label"), f(`family.${p.family}`)], [f("gender.label"), f(`gender.${p.gender}`)],
    [f("mood.label"), p.moods.map((m) => f(`mood.${m}`)).join(", ")], [t("sku"), p.id], [t("ingredients"), p.ingredients || (p.isDemo ? t("ingredientsTodo") : "")], [t("responsible"), p.responsiblePerson || (p.isDemo ? t("responsibleTodo") : "")],
  ];
  const acc = "group border-b border-line", sum = "flex min-h-15 items-center justify-between font-medium", chev = <ChevronIcon className="transition-transform duration-300 group-open:rotate-180" />;
  return (
    <>
      <JsonLd data={{ "@type": "Product", name: p.name, description: p.description[locale], sku: p.id, image: p.images.map((i) => abs(i.src)), brand: { "@type": "Brand", name: p.brand.name }, category: type,
        // Only genuine, approved reviews reach search engines. The demo score never does.
        ...(reviews.length ? { aggregateRating: { "@type": "AggregateRating", ratingValue: (reviews.reduce((a, x) => a + x.rating, 0) / reviews.length).toFixed(1), reviewCount: reviews.length } } : {}),
        offers: p.variants.map((v) => ({ "@type": "Offer", sku: v.id, name: `${v.volumeMl} ml`, price: (v.priceCents / 100).toFixed(2), priceCurrency: "EUR", availability: `https://schema.org/${v.stock > 0 ? "InStock" : "OutOfStock"}`, itemCondition: "https://schema.org/NewCondition", url: localized(locale, `/product/${p.slug}`), seller: { "@type": "Organization", name: SITE.name } })) }} />
      <div className="wrap pt-6 lg:pt-8"><Breadcrumbs items={[{ name: n(p.gender), href: `/collections/${p.gender}` }, { name: p.name, href: `/product/${p.slug}` }]} /></div>
      <div className="wrap grid gap-10 pt-6 pb-20 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:pt-8 lg:pb-28 xl:gap-24">
        <Gallery name={p.name} images={images} />
        <div className="lg:sticky lg:top-36 lg:max-w-md lg:self-start">
          <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-stone"><Link href={`/shop?brand=${p.brandId}`} className="link-quiet">{p.brand.name}</Link>{p.isDemo && <span className="bg-beige px-2 py-0.5 text-xs text-charcoal">{common("demoTag")}</span>}</p>
          <h1 className="mt-2 text-[clamp(3rem,5vw,4.5rem)] leading-[.95]">{p.name}</h1>
          <p className="mt-3 text-stone">{type}</p>
          <p className="mt-6 font-serif text-title italic">{p.summary[locale]}</p>
          <div className="mt-8"><BuyBox productId={p.id} name={p.name} variants={p.variants} /></div>
          <div className="mt-10 border-t border-line">
            <details open className={acc}><summary className={sum}>{t("about")}{chev}</summary><p className="pb-6 text-stone">{p.description[locale]}</p></details>
            <details className={acc}><summary className={sum}>{t("details")}{chev}</summary><dl className="space-y-2 pb-6 text-sm">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="grid grid-cols-[9rem_1fr] gap-4"><dt className="text-stone">{k}</dt><dd>{v}</dd></div>)}</dl></details>
            <details className={acc}><summary className={sum}>{t("deliveryTitle")}{chev}</summary><p className="pb-6 text-sm text-stone">{std && be && t("delivery", { price: money(std.priceCents, locale), free: be.freeFromCents === null ? "–" : money(be.freeFromCents, locale), min: std.minDays, max: std.maxDays })} <Link href="/shipping" className="underline underline-offset-4">{t("deliveryLink")}</Link></p></details>
            <details className={acc}><summary className={sum}>{t("returnsTitle")}{chev}</summary><p className="pb-6 text-sm text-stone">{t("returns", { days: s.returnDays })} <Link href="/returns" className="underline underline-offset-4">{t("returnsLink")}</Link></p></details>
          </div>
        </div>
      </div>

      {/* Time runs left to right; each stage is as wide as it is long-lasting. */}
      <section className="section bg-beige" aria-labelledby="notes"><div className="wrap">
        <div className="mb-12 grid gap-4 lg:mb-20 lg:grid-cols-2 lg:items-end"><h2 id="notes" className="text-h2">{t("notesTitle")}</h2><p className="max-w-sm lg:justify-self-end">{t("notesText")}</p></div>
        <ol className="flex flex-col lg:flex-row">{stages.map((x) => <li key={x.k} className={`relative border-charcoal pb-10 pl-7 max-lg:border-l lg:border-t lg:pt-8 lg:pr-8 lg:pb-0 lg:pl-0 ${x.w}`}><span aria-hidden="true" className="absolute top-1 -left-[5px] size-[9px] rounded-full bg-charcoal lg:-top-[5px] lg:left-0" /><p className="text-sm">{x.time}</p><h3 className="mt-1 font-sans text-sm font-medium">{t(x.k)}</h3><ul className="mt-4 font-serif text-[2rem] leading-[1.12] xl:text-[2.75rem]">{x.notes.map((y) => <li key={y}>{y}</li>)}</ul></li>)}</ol>
      </div></section>

      <section className="wrap section" aria-labelledby="reviews"><div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div><h2 id="reviews" className="text-h2">{r("title")}</h2>{p.demoRating !== null && p.isDemo && !reviews.length && <p className="mt-5 inline-block border border-dashed border-[#a79c8c] px-3 py-1.5 text-xs text-stone">{t("demoRating", { rating: new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).format(p.demoRating) })}</p>}<p className="mt-5 max-w-xs text-sm text-stone">{r("policy")}</p></div>
        <div>{reviews.length ? <ul className="divide-y divide-line border-y border-line">{reviews.map((x) => <li key={x.id} className="py-7"><p className="text-sm font-medium">{r("stars", { n: x.rating })}</p><p className="mt-2 font-serif text-title">{x.body}</p><p className="mt-3 text-xs text-stone">{x.author}, {date(x.createdAt, locale)}. {r("verified")}</p></li>)}</ul> : <p className="max-w-xl font-serif text-h3">{r("none", { name: p.name })}</p>}<ReviewForm productId={p.id} /></div>
      </div></section>

      <section className="wrap pb-24 lg:pb-36" aria-labelledby="related"><h2 id="related" className="mb-10 text-h2">{t("related")}</h2><div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">{related(p, all).map((x) => <ProductCard key={x.id} p={toCard(x, f(`concentration.${x.concentration}`))} />)}</div></section>
    </>
  );
}
