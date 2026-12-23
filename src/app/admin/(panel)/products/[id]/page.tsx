import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllProducts, getBrands, getCategories } from "@/lib/catalog";
import { ProductForm } from "@/components/admin/product-form";
import { Title } from "@/components/admin/ui";
export const metadata = { title: "Edit product" };
export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params, [all, b, c, q] = await Promise.all([getAllProducts(), getBrands(), getCategories(), searchParams]), p = all.find((x) => x.id === id); if (!p) notFound();
  // A new key after each save loads the stored values back into the form.
  return <><Title action={p.isPublished && <Link href={`/nl/product/${p.slug}`} className="link text-sm">View in shop</Link>}>{p.name}</Title><ProductForm key={JSON.stringify([p.images, p.variants])} p={p} brands={b} categories={c.map((x) => ({ id: x.id, name: x.name.en }))} saved={!!q.saved} /></>;
}
