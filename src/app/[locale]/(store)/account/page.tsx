import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/config/site";
import { logout } from "@/app/actions";
import { getDb } from "@/db/client";
import { orders } from "@/db/schema";
import { Link } from "@/i18n/navigation";
import { getUser } from "@/lib/auth";
import { date, moneyExact } from "@/lib/format";
import { pageMeta } from "@/lib/seo";
import { AccountForms } from "@/components/ui/account-forms";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const locale = (await params).locale as Locale, t = await getTranslations({ locale, namespace: "account" }); return pageMeta({ locale, path: "/account", title: t("title"), description: t("loginText"), noindex: true }); }
export default async function Account() {
  const [t, s, user, locale] = await Promise.all([getTranslations("account"), getTranslations("status"), getUser(), getLocale()]);
  if (!user) return <div className="wrap pt-12 pb-28 lg:pt-20"><h1 className="mb-12 text-h1">{t("title")}</h1><AccountForms /></div>;
  const list = await (await getDb()).select().from(orders).where(eq(orders.userId, user.id)).orderBy(desc(orders.createdAt));
  return (
    <div className="wrap pt-12 pb-28 lg:pt-20"><div className="mb-14 flex flex-wrap items-end justify-between gap-6"><h1 className="text-h1">{t("hello", { name: user.name.split(" ")[0] ?? "" })}</h1><form action={logout}><button className="link text-sm">{t("logout")}</button></form></div>
      <h2 className="mb-5 text-h3">{t("orders")}</h2>
      {list.length ? <ul className="max-w-3xl divide-y divide-line border-y border-line">{list.map((o) => <li key={o.id}><Link href={`/checkout/status/${o.accessToken}`} aria-label={t("viewOrder", { id: o.id })} className="grid grid-cols-2 gap-2 py-5 sm:grid-cols-4"><span className="font-medium">{o.id}</span><span className="text-stone">{date(o.createdAt, locale)}</span><span>{s(`s.${o.status}`)}</span><span className="tabular-nums sm:text-right">{moneyExact(o.totalCents, locale)}</span></Link></li>)}</ul> : <p className="text-stone">{t("noOrders")}</p>}
    </div>
  );
}
