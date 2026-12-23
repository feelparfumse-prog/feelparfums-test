import { notFound } from "next/navigation";
import { getOrder } from "@/lib/orders";
import { OrderStatusForm } from "@/components/admin/forms";
import { Panel, Status, Title, eur, when } from "@/components/admin/ui";
export const metadata = { title: "Order" };
export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const o = await getOrder({ id: (await params).id }); if (!o) notFound(); const a = o.address, row = "flex justify-between gap-4 py-1";
  return <><Title text={`Placed ${when(o.createdAt)}, in ${{ nl: "Dutch", fr: "French", en: "English" }[o.locale]}`}>Order {o.id}</Title>
    {o.needsAttention && <p className="mb-6 border-l-2 border-wine bg-white p-4 text-sm">This order needs a manual check: the paid amount or the available stock did not match.</p>}
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]"><Panel title="Items"><ul className="divide-y divide-line">{o.items.map((i) => <li key={i.id} className="flex justify-between gap-4 py-3"><span>{i.quantity} × {i.name}, {i.volumeMl} ml<br /><span className="text-xs text-stone">{i.brand}, {i.variantId}</span></span><span className="tabular-nums">{eur(i.unitCents * i.quantity)}</span></li>)}</ul><dl className="mt-4 border-t border-line pt-4 text-sm tabular-nums"><div className={row}><dt>Subtotal</dt><dd>{eur(o.subtotalCents)}</dd></div><div className={row}><dt>Shipping, {o.shippingMethod}</dt><dd>{eur(o.shippingCents)}</dd></div><div className={`${row} text-base font-medium`}><dt>Total</dt><dd>{eur(o.totalCents)}</dd></div><div className={`${row} text-stone`}><dt>Includes VAT ({o.vatRate}%)</dt><dd>{eur(o.vatCents)}</dd></div></dl></Panel>
      <div className="grid content-start gap-6"><Panel title="Status"><OrderStatusForm id={o.id} status={o.status} attention={o.needsAttention} /></Panel><Panel title="Payment"><p><Status s={o.paymentStatus} /></p>{o.paymentRef && <p className="mt-2 text-xs break-all text-stone">{o.paymentProvider}: {o.paymentRef}</p>}</Panel><Panel title="Customer"><address className="text-sm not-italic">{a.firstName} {a.lastName}<br />{a.street} {a.houseNumber}{a.extra && `, ${a.extra}`}<br />{a.postalCode} {a.city}, {a.country}<br /><a className="link" href={`mailto:${o.email}`}>{o.email}</a><br />{a.phone}</address></Panel></div></div></>;
}
