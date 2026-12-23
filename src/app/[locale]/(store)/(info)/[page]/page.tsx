import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { date, money, moneyExact } from "@/lib/format";
import { INFO_PAGES, readInfoPage, renderInfoPage, type InfoPage } from "@/lib/pages";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { PageHead } from "@/components/ui/page-head";

type Props = { params: Promise<{ locale: string; page: string }> };
const isPage = (p: string): p is InfoPage => (INFO_PAGES as readonly string[]).includes(p);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, page } = await params; if (!isPage(page)) return {};
  const p = await readInfoPage(page, locale as Locale); return pageMeta({ locale: locale as Locale, path: `/${page}`, title: p.title, description: p.description });
}
export default async function InfoPageView({ params }: Props) {
  const { page } = await params; if (!isPage(page)) notFound();
  const locale = await getLocale(), [p, s, t, f, c] = await Promise.all([readInfoPage(page, locale), getSettings(), getTranslations("legal"), getTranslations("footer"), getTranslations("checkout")]);
  const parts = await renderInfoPage(p.body, s, locale);
  return (
    <><PageHead title={p.title} text={p.description} href={`/${page}`} />
      <div className="wrap grid gap-12 pt-12 pb-28 lg:grid-cols-[1fr_1.9fr] lg:gap-16 lg:pt-24 lg:pb-44">
        <nav aria-label={f("service")} className="max-lg:order-2"><ul className="space-y-1 font-serif text-title lg:sticky lg:top-28">{INFO_PAGES.map((x) => <li key={x}><Link href={`/${x}`} aria-current={x === page ? "page" : undefined} className="block py-1.5"><span className="link-quiet" aria-current={x === page ? "page" : undefined}>{f(x)}</span></Link></li>)}<li><Link href="/faq" className="block py-1.5"><span className="link-quiet">{f("faq")}</span></Link></li></ul></nav>
        <article><p className="mb-8 max-w-[42rem] border-l-2 border-champagne bg-white px-4 py-3 text-sm">{t("review")}</p>
          {parts.map((html, i) => <div key={i}>{i > 0 && (
            <div className="prose overflow-x-auto"><table><thead><tr><th>{t("zone")}</th><th>{t("time")}</th><th>{t("price")}</th><th>{t("freeFrom")}</th></tr></thead><tbody>{s.shippingZones.flatMap((z) => z.methods.map((m) => <tr key={z.id + m.id}><td>{t.has(`zones.${z.id}` as "zones.be") ? t(`zones.${z.id}` as "zones.be") : z.label}<br /><span className="text-stone">{c(m.id)}</span></td><td>{c("days", { min: m.minDays, max: m.maxDays })}</td><td className="tabular-nums">{moneyExact(m.priceCents, locale)}</td><td className="tabular-nums">{m.id === "standard" && z.freeFromCents !== null ? money(z.freeFromCents, locale) : "–"}</td></tr>))}</tbody></table></div>)}
            <div className="prose" dangerouslySetInnerHTML={{ __html: html }} /></div>)}
          <p className="mt-12 text-xs text-stone">{t("updated")}: {date(p.updated, locale)}</p></article>
      </div></>
  );
}
