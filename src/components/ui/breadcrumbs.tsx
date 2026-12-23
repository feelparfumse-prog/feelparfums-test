import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localized } from "@/lib/seo";
import { JsonLd } from "./json-ld";
export async function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  const [t, locale] = await Promise.all([getTranslations("common"), getLocale()]), all = [{ name: t("home"), href: "/" }, ...items];
  return (
    <nav aria-label={t("breadcrumb")} className="text-xs text-stone">
      <ol className="flex flex-wrap items-center gap-x-2">{all.map((i, n) => <li key={i.href} className="flex items-center gap-2">{n > 0 && <span aria-hidden="true" className="text-champagne">/</span>}{n === all.length - 1 ? <span aria-current="page" className="pb-[0.15em]">{i.name}</span> : <Link href={i.href} className="link-quiet">{i.name}</Link>}</li>)}</ol>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: all.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.name, item: localized(locale, i.href) })) }} />
    </nav>
  );
}
