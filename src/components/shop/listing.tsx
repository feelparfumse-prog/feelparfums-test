import { getLocale, getTranslations } from "next-intl/server";
import { CONCENTRATIONS, FAMILIES, GENDERS, MOODS } from "@/config/commerce";
import { Link } from "@/i18n/navigation";
import { getBrands, getCategories, getProducts, toCard } from "@/lib/catalog";
import { activeCount, facetCounts, filterProducts, FACETS, parseFilters, type Facet, type Filters } from "@/lib/filters";
import type { CatalogProduct } from "@/lib/types";
import { ProductCard } from "@/components/product/product-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FilterPanel, FilterSheet, SortSelect, ActiveFilters, type FacetGroup } from "./filters-ui";

/** One listing for /shop and every collection. Filters live in the URL, so results can be shared and bookmarked. */
export async function Listing({ params, title, intro, scope, crumbs, hide = [] }: { params: Record<string, string | string[] | undefined>; title: string; intro: string; scope?: (p: CatalogProduct) => boolean; crumbs: { name: string; href: string }[]; hide?: Facet[] }) {
  const [t, f, all, brands, cats, locale] = await Promise.all([getTranslations("shop"), getTranslations("facets"), getProducts(), getBrands(), getCategories(), getLocale()]);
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
  return (
    <div className="wrap pt-8 pb-24 lg:pt-10 lg:pb-36">
      <Breadcrumbs items={crumbs} />
      <header className="grid gap-4 pt-8 pb-10 lg:grid-cols-2 lg:items-end lg:pt-14 lg:pb-16"><h1 className="text-h1">{filters.q ? t("results", { q: filters.q }) : title}</h1><p className="max-w-md text-stone lg:justify-self-end">{intro}</p></header>
      <div className="lg:grid lg:grid-cols-[15rem_1fr] lg:gap-14 xl:gap-20">
        <aside className="max-lg:hidden" aria-label={t("filters")}><FilterPanel {...panel} /></aside>
        <div>
          <div className="sticky top-16 z-10 -mx-5 flex items-center justify-between gap-4 border-y border-line bg-ivory px-5 md:-mx-10 md:px-10 lg:static lg:mx-0 lg:mb-8 lg:border-t-0 lg:px-0 lg:pb-3">
            <p className="text-sm max-lg:hidden" role="status">{t("count", { count: shown.length })}</p><FilterSheet {...panel} /><SortSelect value={filters.sort} />
          </div>
          {(chips.length > 0 || filters.q || filters.min !== null || filters.max !== null) && <ActiveFilters chips={chips} q={filters.q} min={filters.min} max={filters.max} />}
          <p className="py-4 text-sm text-stone lg:hidden" aria-hidden="true">{t("count", { count: shown.length })}</p>
          {shown.length ? <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6 lg:gap-y-16">{shown.map((p, i) => <li key={p.id}><ProductCard p={toCard(p, f(`concentration.${p.concentration}`))} eager={i < 3} /></li>)}</ul>
            : <div className="py-20"><h2 className="max-w-lg text-h2">{t("emptyTitle")}</h2><p className="mt-4 text-stone">{t("emptyText")}</p><Link href={crumbs.at(-1)!.href} className="btn mt-8">{t("clear")}</Link></div>}
          {all.some((p) => p.isDemo) && <p className="mt-16 text-xs text-stone">{t("demoNote")}</p>}
        </div>
      </div>
    </div>
  );
}
