import Image from "next/image";
import Link from "next/link";
import { getAllProducts } from "@/lib/catalog";
import { Table, Title, eur } from "@/components/admin/ui";
export const metadata = { title: "Products" };
export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").toLowerCase(), list = (await getAllProducts()).filter((p) => !q || `${p.name} ${p.brand.name} ${p.id}`.toLowerCase().includes(q));
  return <><Title action={<Link href="/admin/products/new" className="btn">Add product</Link>}>Products</Title><form className="mb-5 max-w-sm"><label className="sr-only" htmlFor="q">Search products</label><input id="q" name="q" type="search" defaultValue={q} placeholder="Search name, brand or ID" className="field" /></form>
    <Table head={["", "Product", "Brand", "Sizes and prices", "Stock", "Shown"]} empty="No product matches your search.">{list.map((p) => <tr key={p.id}><td className="w-16"><span className="relative block aspect-[4/5] w-12 bg-beige">{p.images[0] && <Image src={p.images[0].src} alt="" fill sizes="3rem" className="object-cover" />}</span></td><td><Link href={`/admin/products/${p.id}`} className="link font-medium">{p.name}</Link><br /><span className="text-xs text-stone">{p.id}</span></td><td>{p.brand.name}</td><td>{p.variants.map((v) => `${v.volumeMl} ml ${eur(v.priceCents)}`).join(", ")}</td><td className="tabular-nums">{p.variants.reduce((n, v) => n + v.stock, 0)}</td><td>{p.isPublished ? "Yes" : "Hidden"}</td></tr>)}</Table></>;
}
