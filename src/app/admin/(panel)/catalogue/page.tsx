import { getAllProducts, getBrands, getCategories } from "@/lib/catalog";
import { BrandForm, CategoryForm, DeleteForm } from "@/components/admin/forms";
import { Title } from "@/components/admin/ui";
export const metadata = { title: "Brands and categories" };
export default async function Catalogue() {
  const [b, c, p] = await Promise.all([getBrands(), getCategories(), getAllProducts()]), sum = "flex justify-between px-5 py-4", box = "border border-line bg-white [&>details+details]:border-t [&>details+details]:border-line";
  return <><Title text="Each category gets its own page at /collections/… Women, men, unisex, new arrivals and best sellers follow from the products themselves.">Brands and categories</Title>
    <h2 className="mb-4 text-title">Categories</h2><div className={box}>{c.map((x) => <details key={x.id}><summary className={sum}><span className="font-medium">{x.name.en}</span><span className="text-sm text-stone">{p.filter((y) => y.categoryIds.includes(x.id)).length} products</span></summary><div className="px-5 pb-6"><CategoryForm c={x} /><DeleteForm kind="category" id={x.id} /></div></details>)}<details><summary className={`${sum} text-bronze`}>Add a category</summary><div className="px-5 pb-6"><CategoryForm /></div></details></div>
    <h2 className="mt-12 mb-4 text-title">Brands</h2><div className={box}>{b.map((x) => <details key={x.id}><summary className={sum}><span className="font-medium">{x.name}</span><span className="text-sm text-stone">{p.filter((y) => y.brandId === x.id).length} products</span></summary><div className="px-5 pb-6"><BrandForm b={x} /><DeleteForm kind="brand" id={x.id} /></div></details>)}<details><summary className={`${sum} text-bronze`}>Add a brand</summary><div className="px-5 pb-6"><BrandForm /></div></details></div></>;
}
