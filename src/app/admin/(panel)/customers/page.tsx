import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders, users } from "@/db/schema";
import { Title, eur, when } from "@/components/admin/ui";
export const metadata = { title: "Customers" };
export default async function Customers() {
  const db = await getDb(), [o, u] = await Promise.all([db.select().from(orders).orderBy(desc(orders.createdAt)), db.select().from(users).where(eq(users.role, "customer"))]);
  const map = new Map<string, { name: string; account: boolean; orders: typeof o }>();
  for (const x of u) map.set(x.email, { name: x.name, account: true, orders: [] });
  for (const x of o) { const c = map.get(x.email) ?? { name: `${x.address.firstName} ${x.address.lastName}`, account: false, orders: [] }; c.orders.push(x); map.set(x.email, c); }
  return <><Title text="Everyone who ordered or created an account. Open a row for the order history.">Customers</Title>{map.size ? <div className="border border-line bg-white">{[...map].map(([email, c]) => { const paid = c.orders.filter((x) => x.paymentStatus === "paid"), a = c.orders[0]?.address; return <details key={email} className="border-b border-line last:border-0"><summary className="grid gap-1 px-5 py-4 text-sm sm:grid-cols-[1.4fr_1.6fr_1fr_1fr]"><span className="font-medium">{c.name}</span><span className="break-all">{email}</span><span>{c.orders.length} order{c.orders.length === 1 ? "" : "s"}{c.account ? ", account" : ""}</span><span className="tabular-nums sm:text-right">{eur(paid.reduce((n, x) => n + x.totalCents, 0))} paid</span></summary><div className="grid gap-6 bg-ivory px-5 py-5 text-sm sm:grid-cols-2">{a ? <address className="not-italic">{a.street} {a.houseNumber}{a.extra && `, ${a.extra}`}<br />{a.postalCode} {a.city}, {a.country}<br />{a.phone}</address> : <p className="text-stone">No address yet.</p>}<ul className="space-y-1">{c.orders.map((x) => <li key={x.id}><Link className="link" href={`/admin/orders/${x.id}`}>{x.id}</Link>, {when(x.createdAt)}, {eur(x.totalCents)}</li>)}</ul></div></details>; })}</div> : <p className="border border-line bg-white p-8 text-stone">Customers appear after the first order or registration.</p>}</>;
}
