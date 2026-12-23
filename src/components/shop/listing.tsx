import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { CONCENTRATIONS, FAMILIES, GENDERS, MOODS } from "@/config/commerce";
import { Link } from "@/i18n/navigation";
import { getBrands, getCategories, getProducts, toCard } from "@/lib/catalog";
import { activeCount, facetCounts, filterProducts, FACETS, parseFilters, type Facet, type Filters } from "@/lib/filters";
import type { CatalogProduct } from "@/lib/types";
import { ProductCard } from "@/components/product/product-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ActiveFilters, FilterSheet, MoodRow, SortSelect, type FacetGroup } from "./filters-ui";

/** Photograph and focal point that open each collection. New categories fall back to the group portrait. */
const COVER: Record<string, [string, string]> = {
  women: ["women", "50% 45%"], men: ["men", "50% 40%"], unisex: ["unisex", "50% 48%"], niche: ["niche-wide", "68% 50%"], "new-arrivals": ["mood-bright", "78% 60%"], "best-sellers": ["mood-tender", "78% 60%"], everyday: ["mood-calm", "78% 60%"], evening: ["mood-mysterious", "78% 60%"],
};

/** One listing for /shop and every collection. Filters live in the URL, so results can be shared and bookmarked. */
export async function Listing({ params, title, intro, scope, crumbs, hide = [] }: { params: Record<string, string | string[] | undefined>; title: string; intro: string; scope?: (p: CatalogProduct) => boolean; crumbs: { name: string; href: string }[]; hide?: Facet[] }) {
  const [t, f, h, all, brands, cats, locale] = await Promise.all([getTranslations("shop"), getTranslations("facets"), getTranslations("home"), getProducts(), getBrands(), getCategories(), getLocale()]);
  const base = scope ? all.filter(scope) : all, filters: Filters = parseFilters(params);
  for (const k of hide) filters[k] = [];
  const shown = filterProducts(base, filters), counts = facetCounts(base, filters), n = activeCount(filters);
  const opts: Record<Facet, { value: string; label: string }[]> = {
    mood: MOODS.map((v) => ({ value: v, label: f(`mood.${v}`) })), gender: GENDERS.map((v) => ({ value: v, label: f(`gender.${v}`) })),
    category: cats.map((c) => ({ value: c.id, label: c.name[locale] })), family: FAMILIES.map((v) => ({ value: v, label: f(`family.${v}`) })),
    concentration: CONCENTRATIONS.map((v) => ({ value: v, label: f(`concentration.${v}`) })), brand: brands.map((b) => ({ value: b.id, label: b.name })),
  };
  const labels: Record<Facet, string> = { mood: f("mood.label"), gender: f("gender.label"), category: f("category"), family: f("family.label"), concentration: f("concentration.label"), brand: f("brand") };
  const order: Facet[] = ["mood", "gender", "family", "concentration", "category", "brand"];
  const groups: FacetGroup[] = order.filter((k) => !hide.includes(k)).map((k) => ({ key: k, label: labels[k], options: opts[k].map((o) => ({ ...o, count: counts[k][o.value] ?? 0, on: filters[k].includes(o.value) })).filter((o) => o.count > 0 || o.on) })).filter((g) => g.options.length > 0);
  const chips = FACETS.flatMap((k) => filters[k].map((v) => ({ key: k as string, value: v, label: opts[k].find((o) => o.value === v)?.label ?? v })));
  const panel = { groups, min: filters.min, max: filters.max, q: filters.q, total: shown.length, active: n };
  const untouched = !n && !filters.q, card = (p: CatalogProduct) => toCard(p, f(`concentration.${p.concentration}`));
  // Browsing gets rhythm: a lead picture and a pause. Searching and filtering get a plain, scannable grid.
  const lead = untouched && shown.length >= 6, pause = lead && shown.length >= 12;
  // A single chosen feeling opens with its own room.
  const single = filters.mood.length === 1 ? filters.mood[0]! : null, slug = crumbs.at(-1)!.href.split("/").at(-1)!;
  const [cover, focus] = single ? [`mood-${single}`, "78% 60%"] : COVER[slug] ?? ["collection", "50% 60%"];
  return (
    <>
      <header className={filters.q ? "wrap pt-8 pb-12 lg:pt-10 lg:pb-16" : "lg:grid lg:min-h-[min(38rem,62svh)] lg:grid-cols-[1fr_1.15fr]"}>
        {!filters.q && <div className="relative aspect-[5/4] overflow-hidden bg-beige lg:order-2 lg:aspect-auto"><Image src={`/images/campaign/${cover}.jpg`} alt="" fill sizes="(min-width: 64rem) 54vw, 100vw" loading="eager" fetchPriority="high" style={{ objectPosition: focus }} className="settle object-cover" /></div>}
        <div className={filters.q ? "" : "flex flex-col justify-between gap-10 px-5 pt-6 pb-10 md:px-10 lg:pt-10 lg:pb-14 xl:pl-14"}>
          <Breadcrumbs items={crumbs} />
          <div className={filters.q ? "pt-12" : ""}><h1 className="text-h1 hyphens-auto lg:text-[clamp(4rem,6.6vw,8rem)]">{filters.q ? t("results", { q: filters.q }) : title}</h1><p className="mt-6 max-w-sm text-stone lg:text-lg">{single ? h(`moods.${single as "calm"}`) : intro}</p></div>
        </div>
      </header>
      <div className="sticky top-16 z-20 border-y border-line bg-ivory lg:top-20"><div className="wrap flex items-center justify-between gap-6"><FilterSheet {...panel} /><div className="min-w-0 max-lg:hidden"><MoodRow moods={opts.mood.map((o) => ({ ...o, on: filters.mood.includes(o.value) })).filter((o) => (counts.mood[o.value] ?? 0) > 0 || o.on)} /></div><SortSelect value={filters.sort} /></div></div>
      <div className="wrap pb-28 lg:pb-44">
        {(chips.length > 0 || filters.q || filters.min !== null || filters.max !== null) && <ActiveFilters chips={chips} q={filters.q} min={filters.min} max={filters.max} />}
        <p className="py-5 text-sm text-stone lg:py-7" role="status">{t("count", { count: shown.length })}</p>
        {shown.length ? <ul className="grid grid-cols-2 gap-x-3 gap-y-11 md:gap-x-5 lg:grid-cols-3 lg:gap-y-20">{shown.map((p, i) => [
          <li key={p.id} className={lead && i === 0 ? "col-span-2 lg:row-span-2" : ""}><ProductCard p={card(p)} large={lead && i === 0} eager={i < 3} sizes={lead && i === 0 ? "(min-width: 64rem) 64vw, 100vw" : "(min-width: 64rem) 32vw, 50vw"} /></li>,
          pause && i === 8 && <li key="pause" className="col-span-full -mx-5 my-4 md:-mx-10 lg:my-8 xl:-mx-14"><Link href="/shop?mood=calm" className="group relative block aspect-[4/5] overflow-hidden sm:aspect-[2/1] lg:aspect-[5/2]"><Image src="/images/campaign/mood-calm.jpg" alt="" fill sizes="(max-width: 40rem) 200vw, 100vw" className="drift object-cover object-[84%_60%] sm:object-[50%_70%]" /><span className="absolute inset-0 bg-linear-to-t from-[#cfccc5] to-transparent to-50% sm:bg-linear-to-r sm:to-60%" /><span className="absolute inset-x-5 bottom-6 md:inset-x-10 lg:bottom-12 xl:inset-x-14"><span className="display block font-serif text-h2">{f("mood.calm")}</span><span className="mt-3 block max-w-xs">{h("moods.calm")}</span><span className="link mt-4 inline-block text-sm font-medium">{h("feelCta", { count: base.filter((x) => x.moods.includes("calm")).length })}</span></span></Link></li>,
        ])}</ul>
          : <div className="py-20 lg:py-32"><h2 className="max-w-3xl text-h2">{t("emptyTitle")}</h2><p className="mt-5 text-lg text-stone">{t("emptyText")}</p><Link href={crumbs.at(-1)!.href} className="btn mt-9">{t("clear")}</Link></div>}
        {all.some((p) => p.isDemo) && <p className="mt-20 text-xs text-stone">{t("demoNote")}</p>}
      </div>
    </>
  );
}
