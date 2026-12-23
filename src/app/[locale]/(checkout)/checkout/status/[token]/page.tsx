import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { countryName, date, moneyExact } from "@/lib/format";
import { applyPayment, getOrder } from "@/lib/orders";
import { getPaymentProvider } from "@/payments";
import { ClearCart } from "@/components/checkout/clear-cart";
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function Status({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params; let order = await getOrder({ token }); if (!order) notFound();
  // Coming back from the payment page proves nothing. Ask the provider.
  if (order.paymentStatus === "open" && order.paymentRef) {
    const p = getPaymentProvider();
    if (p?.id === order.paymentProvider) { try { await applyPayment(await p!.status(order.paymentRef)); order = (await getOrder({ token }))!; } catch (e) { console.error("Status check failed:", e instanceof Error ? e.message : e); } }
  }
  const [t, c, locale] = await Promise.all([getTranslations("status"), getTranslations("cart"), getLocale()]), a = order.address;
  const view = order.paymentStatus === "paid" ? "paid" : order.paymentStatus === "refunded" ? "refunded" : order.paymentStatus === "not_configured" ? "demo" : order.paymentStatus === "open" ? "open" : "failed";
  const h = "mb-1 text-stone", row = "flex justify-between gap-4";
  return (
    <div className="grid gap-14 lg:grid-cols-[1fr_28rem] lg:gap-24 lg:py-20">
      {(view === "paid" || view === "demo") && <ClearCart />}
      <div><h1 className="text-h1">{view === "paid" ? t("paidTitle", { name: a.firstName }) : t(`${view}Title`)}</h1><p className="mt-6 max-w-lg text-lg text-stone">{t(`${view}Text`)}</p>
        {view === "open" && <Link href={`/checkout/status/${token}`} className="btn mt-8">{t("refresh")}</Link>}{view === "failed" && <Link href="/checkout" className="btn mt-8">{t("retry")}</Link>}
        <dl className="mt-12 grid max-w-xl grid-cols-2 gap-8 border-t border-line pt-8 text-sm"><div><dt className={h}>{t("order")}</dt><dd className="font-medium">{order.id}</dd></div><div><dt className={h}>{t("placed")}</dt><dd>{date(order.createdAt, locale)}</dd></div><div><dt className={h}>{t("state")}</dt><dd>{t(`s.${order.status}`)}</dd></div><div><dt className={h}>{t("deliverTo")}</dt><dd>{a.firstName} {a.lastName}<br />{a.street} {a.houseNumber}{a.extra && `, ${a.extra}`}<br />{a.postalCode} {a.city}<br />{countryName(a.country, locale)}</dd></div></dl>
        <Link href="/shop" className="link mt-10 inline-block text-sm">{c("continue")}</Link></div>
      <aside className="self-start bg-beige p-6 lg:p-9"><ul className="space-y-4">{order.items.map((l) => <li key={l.id} className="flex items-center gap-4"><span className="relative aspect-[4/5] w-16 flex-none bg-beige"><Image src={l.image} alt="" fill sizes="4rem" className="object-cover" /></span><span className="flex-1"><span className="block font-serif text-xl leading-tight">{l.name}</span><span className="text-xs text-stone">{l.volumeMl} ml, {l.quantity} ×</span></span><span className="text-sm tabular-nums">{moneyExact(l.unitCents * l.quantity, locale)}</span></li>)}</ul>
        <dl className="mt-7 space-y-2 border-t border-line pt-6 text-sm tabular-nums"><div className={row}><dt>{c("subtotal")}</dt><dd>{moneyExact(order.subtotalCents, locale)}</dd></div><div className={row}><dt>{c("shipping")}</dt><dd>{order.shippingCents ? moneyExact(order.shippingCents, locale) : c("free")}</dd></div><div className={`${row} border-t border-line pt-4 text-base font-medium`}><dt>{c("total")}</dt><dd>{moneyExact(order.totalCents, locale)}</dd></div><div className={`${row} text-stone`}><dt>{c("vat", { rate: new Intl.NumberFormat(locale).format(order.vatRate) })}</dt><dd>{moneyExact(order.vatCents, locale)}</dd></div></dl></aside>
    </div>
  );
}
