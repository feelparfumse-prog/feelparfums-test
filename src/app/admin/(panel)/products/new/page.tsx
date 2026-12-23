import { getBrands, getCategories } from "@/lib/catalog";
import { ProductForm } from "@/components/admin/product-form";
import { Title } from "@/components/admin/ui";
export const metadata = { title: "New product" };
export default async function NewProduct() { const [b, c] = await Promise.all([getBrands(), getCategories()]); return <><Title>New product</Title><ProductForm brands={b} categories={c.map((x) => ({ id: x.id, name: x.name.en }))} /></>; }
