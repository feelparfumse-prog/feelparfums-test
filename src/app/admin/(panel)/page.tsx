import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { messages, orders, reviews } from "@/db/schema";
import { getAllProducts } from "@/lib/catalog";
import { Panel, Status, Table, Title, eur, when } from "@/components/admin/ui";
export default async function Overview() {
  const db = await getDb(), [all, products, open, pendingReviews] = await Promise.all([db.select().from(orders).orderBy(desc(orders.createdAt)), getAllProducts(), db.select().from(messages).where(eq(messages.handled, false)), db.select().from(reviews).where(eq(reviews.approved, false))]);
  const paid = all.filter((o) => o.paymentStatus === "paid"), low = products.flatMap((p) => p.variants.filter((v) => v.stock <= 5).map((v) => ({ p, v }))).sort((a, b) => a.v.stock - b.v.stock);
  const todo = [[all.filter((o) => o.needsAttention).length, "orders with a stock problem", "/admin/orders"], [paid.filter((o) => o.status === "paid").length, "paid orders to prepare", "/admin/orders"], [open.filter((m) => m.kind === "withdrawal").length, "withdrawals to handle", "/admin/inbox"], [open.filter((m) => m.kind === "contact").length, "unanswered messages", "/admin/inbox"], [pendingReviews.length, "reviews to approve", "/admin/inbox"]] as const;
  return (
    <><Title>Overview</Title>
      <div className="grid gap-6 lg:grid-cols-2"><Panel title="To do">{todo.some(([n]) => n > 0) ? <ul className="space-y-2">{todo.filter(([n]) => n > 0).map(([n, l, h]) => <li key={l}><Link href={h} className="link-quiet"><span className="mr-2 font-serif text-title">{n}</span>{l}</Link></li>)}</ul> : <p className="text-stone">Nothing is waiting for you.</p>}</Panel>
        <Panel title="Revenue from paid orders"><p className="font-serif text-h2 lining-nums">{eur(paid.reduce((n, o) => n + o.totalCents, 0))}</p><p className="mt-1 text-sm text-stone">{paid.length} paid, {all.filter((o) => o.paymentStatus === "not_configured").length} demonstration orders not counted</p></Panel></div>
      <h2 className="mt-10 mb-4 text-title">Latest orders</h2><Table head={["Order", "Date", "Customer", "Status", "Total"]} empty="Orders appear here as soon as someone checks out.">{all.slice(0, 6).map((o) => <tr key={o.id}><td><Link className="link" href={`/admin/orders/${o.id}`}>{o.id}</Link></td><td>{when(o.createdAt)}</td><td>{o.address.firstName} {o.address.lastName}</td><td><Status s={o.status} /></td><td className="tabular-nums">{eur(o.totalCents)}</td></tr>)}</Table>
      <h2 className="mt-10 mb-4 text-title">Low stock</h2><Table head={["Product", "Size", "Left"]} empty="Every size has more than 5 in stock.">{low.map(({ p, v }) => <tr key={v.id}><td><Link className="link" href={`/admin/products/${p.id}`}>{p.name}</Link></td><td>{v.volumeMl} ml</td><td>{v.stock || "Sold out"}</td></tr>)}</Table></>
  );
}
