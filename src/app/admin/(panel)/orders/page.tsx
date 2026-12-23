import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders } from "@/db/schema";
import { ORDER_STATUSES } from "@/config/commerce";
import { STATUS_LABEL, Status, Table, Title, eur, when } from "@/components/admin/ui";
export const metadata = { title: "Orders" };
export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams, all = await (await getDb()).select().from(orders).orderBy(desc(orders.createdAt)), list = status ? all.filter((o) => o.status === status) : all;
  return <><Title>Orders</Title><nav aria-label="Filter by status" className="mb-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">{["", ...ORDER_STATUSES].map((s) => <Link key={s} href={s ? `/admin/orders?status=${s}` : "/admin/orders"} aria-current={(status ?? "") === s ? "true" : undefined} className="link-quiet">{s ? STATUS_LABEL[s] : "All"} <span className="text-stone">{s ? all.filter((o) => o.status === s).length : all.length}</span></Link>)}</nav>
    <Table head={["Order", "Date", "Customer", "Country", "Payment", "Status", "Total"]} empty="No orders here.">{list.map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="link font-medium">{o.id}</Link>{o.needsAttention && <span className="ml-2 text-xs text-wine">Check stock</span>}</td><td className="whitespace-nowrap">{when(o.createdAt)}</td><td>{o.address.firstName} {o.address.lastName}<br /><span className="text-xs text-stone">{o.email}</span></td><td>{o.address.country}</td><td><Status s={o.paymentStatus} /></td><td><Status s={o.status} /></td><td className="tabular-nums">{eur(o.totalCents)}</td></tr>)}</Table></>;
}
