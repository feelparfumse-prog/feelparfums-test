"use server";
/** Admin mutations. Each one checks the session itself: actions are public endpoints. */
import { and, eq, inArray, notInArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { CONCENTRATIONS, EU_COUNTRIES, FAMILIES, GENDERS, MOODS, ORDER_STATUSES, type OrderStatus, type ShippingMethod } from "@/config/commerce";
import { LOCALES, type Locale, type Localized, type LocalizedList } from "@/config/site";
import { endSession, login, requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { allow } from "@/lib/request";
import { getSettings, saveSettings } from "@/lib/settings";
import { storeImage } from "@/lib/storage";

export type AdminState = { ok?: string; error?: string } | null;
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const cents = (v: string) => { const n = Number(v.replace(/[€\s]/g, "").replace(",", ".")); return v !== "" && Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null; };
const loc = (f: FormData, k: string): Localized => Object.fromEntries(LOCALES.map((l) => [l, s(f, `${k}.${l}`)])) as Localized;
const locList = (f: FormData, k: string): LocalizedList => Object.fromEntries(LOCALES.map((l) => [l, s(f, `${k}.${l}`).split(",").map((x) => x.trim()).filter(Boolean)])) as LocalizedList;
const refresh = () => revalidatePath("/", "layout");

export async function adminLogin(_: AdminState, f: FormData): Promise<AdminState> {
  if (!(await allow("admin-login", 8, 900))) return { error: "Too many attempts. Try again in fifteen minutes." };
  if (!(await login(s(f, "email"), String(f.get("password") ?? ""), "admin"))) return { error: "Email or password is incorrect." };
  redirect("/admin");
}
export async function adminLogout() { await endSession(); redirect("/admin/login"); }

export async function saveProduct(_: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin();
  const db = await getDb(), existing = s(f, "existingId"), name = s(f, "name"), slug = slugify(s(f, "slug") || name);
  const enums = z.object({ gender: z.enum(GENDERS), concentration: z.enum(CONCENTRATIONS), family: z.enum(FAMILIES), moods: z.array(z.enum(MOODS)) }).safeParse({ gender: s(f, "gender"), concentration: s(f, "concentration"), family: s(f, "family"), moods: f.getAll("moods") });
  if (!name || !slug || !enums.success || !s(f, "brandId")) return { error: "Fill in name, brand, gender, concentration and family." };
  const clash = (await db.select({ id: t.products.id }).from(t.products).where(eq(t.products.slug, slug)))[0];
  if (clash && clash.id !== existing) return { error: `The web address “${slug}” is already used by product ${clash.id}.` };

  // Sizes arrive as parallel lists, one entry per row.
  const ml = f.getAll("v.ml").map(String), price = f.getAll("v.price").map(String), was = f.getAll("v.was").map(String), stock = f.getAll("v.stock").map(String);
  const sizes: { volumeMl: number; priceCents: number; compareAtCents: number | null; stock: number }[] = [];
  for (let i = 0; i < ml.length; i++) {
    if (!ml[i]!.trim() && !price[i]!.trim()) continue;
    const volumeMl = Number(ml[i]), priceCents = cents(price[i]!), compareAtCents = was[i]!.trim() ? cents(was[i]!) : null, st = Number(stock[i] || 0);
    if (!Number.isInteger(volumeMl) || volumeMl < 1 || priceCents === null || priceCents < 1 || !Number.isInteger(st) || st < 0) return { error: `Check size ${i + 1}: volume, price and stock must be valid numbers.` };
    if (compareAtCents !== null && compareAtCents <= priceCents) return { error: `Size ${ml[i]} ml: the previous price must be higher than the current price.` };
    if (sizes.some((x) => x.volumeMl === volumeMl)) return { error: `Size ${ml[i]} ml is listed twice.` };
    sizes.push({ volumeMl, priceCents, compareAtCents, stock: st });
  }
  if (!sizes.length) return { error: "Add at least one size with a price." };

  let images: t.ProductImage[];
  try { images = z.array(z.object({ src: z.string().regex(/^(\/(images|media|brand)\/|https:\/\/)/) })).max(12).parse(JSON.parse(s(f, "images") || "[]")); } catch { return { error: "The image list could not be read. Reload the page and try again." }; }
  try { for (const file of f.getAll("upload")) if (file instanceof File && file.size) images.push({ src: await storeImage(file) }); } catch (e) { return { error: e instanceof Error ? e.message : "An image could not be stored." }; }

  const values = {
    slug, name, brandId: s(f, "brandId"), ...enums.data, summary: loc(f, "summary"), description: loc(f, "description"), topNotes: locList(f, "top"), heartNotes: locList(f, "heart"), baseNotes: locList(f, "base"), images,
    ingredients: s(f, "ingredients"), responsiblePerson: s(f, "responsiblePerson"), isPublished: f.has("isPublished"), isFeatured: f.has("isFeatured"), isNew: f.has("isNew"), isBestSeller: f.has("isBestSeller"), isDemo: f.has("isDemo"),
  };
  let id = existing;
  await db.transaction(async (tx) => {
    if (id) await tx.update(t.products).set(values).where(eq(t.products.id, id));
    else {
      const top = (await tx.select({ id: t.products.id }).from(t.products)).reduce((n, p) => Math.max(n, Number(p.id.match(/^FP-(\d+)$/)?.[1] ?? 0)), 0);
      id = `FP-${String(top + 1).padStart(3, "0")}`; await tx.insert(t.products).values({ id, ...values });
    }
    const keep = sizes.map((x) => `${id}-${x.volumeMl}`);
    await tx.delete(t.variants).where(and(eq(t.variants.productId, id), notInArray(t.variants.id, keep)));
    for (const x of sizes) await tx.insert(t.variants).values({ id: `${id}-${x.volumeMl}`, productId: id, ...x }).onConflictDoUpdate({ target: t.variants.id, set: x });
    await tx.delete(t.productCategories).where(eq(t.productCategories.productId, id));
    const cats = f.getAll("categories").map(String); if (cats.length) await tx.insert(t.productCategories).values(cats.map((categoryId) => ({ productId: id, categoryId })));
  });
  refresh(); redirect(`/admin/products/${id}?saved=1`);
}
export async function deleteProduct(f: FormData) { await requireAdmin(); await (await getDb()).delete(t.products).where(eq(t.products.id, s(f, "id"))); refresh(); redirect("/admin/products"); }

export async function saveBrand(_: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin(); const name = s(f, "name"), id = s(f, "id") || slugify(name); if (!name || !id) return { error: "Enter a brand name." };
  const db = await getDb(), v = { name, description: loc(f, "description"), isDemo: f.has("isDemo") };
  if (s(f, "id")) await db.update(t.brands).set(v).where(eq(t.brands.id, id)); else if (!(await db.insert(t.brands).values({ id, ...v }).onConflictDoNothing().returning()).length) return { error: "A brand with this name already exists." };
  refresh(); return { ok: `${name} saved.` };
}
export async function saveCategory(_: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin(); const name = loc(f, "name"), id = s(f, "id") || slugify(name.en || name.nl); if (LOCALES.some((l) => !name[l])) return { error: "Enter the category name in all three languages." };
  if (!s(f, "id") && ["women", "men", "unisex", "new-arrivals", "best-sellers"].includes(id)) return { error: "This name is reserved for a built-in collection." };
  const db = await getDb(), v = { name, description: loc(f, "description"), sort: Number(s(f, "sort")) || 0 };
  if (s(f, "id")) await db.update(t.categories).set(v).where(eq(t.categories.id, id)); else if (!(await db.insert(t.categories).values({ id, ...v }).onConflictDoNothing().returning()).length) return { error: "This category already exists." };
  refresh(); return { ok: `${name.en} saved.` };
}
export async function deleteBrand(_: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin(); const db = await getDb(), id = s(f, "id"), n = (await db.select({ id: t.products.id }).from(t.products).where(eq(t.products.brandId, id))).length;
  if (n) return { error: `This brand still has ${n} product${n > 1 ? "s" : ""}. Move or delete them first.` };
  await db.delete(t.brands).where(eq(t.brands.id, id)); refresh(); return { ok: "Brand deleted." };
}
export async function deleteCategory(_: AdminState, f: FormData): Promise<AdminState> { await requireAdmin(); await (await getDb()).delete(t.categories).where(eq(t.categories.id, s(f, "id"))); refresh(); return { ok: "Category deleted." }; }

export async function setOrderStatus(_: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin(); const status = z.enum(ORDER_STATUSES).safeParse(s(f, "status")), id = s(f, "id"), db = await getDb(); if (!status.success) return { error: "Choose a status." };
  const order = (await db.select().from(t.orders).where(eq(t.orders.id, id)))[0]; if (!order) return { error: "Order not found." };
  const needsMoney: OrderStatus[] = ["paid", "processing", "shipped", "delivered"];
  if (needsMoney.includes(status.data) && order.paymentStatus !== "paid") return { error: "This order has not been paid, so it cannot move to this status." };
  await db.update(t.orders).set({ status: status.data, needsAttention: f.has("resolved") ? false : order.needsAttention }).where(eq(t.orders.id, id)); refresh();
  return { ok: status.data === "refunded" ? "Status saved. Make the actual refund in your payment provider’s dashboard." : "Status saved." };
}
export async function setHandled(f: FormData) { await requireAdmin(); await (await getDb()).update(t.messages).set({ handled: s(f, "handled") === "1" }).where(eq(t.messages.id, s(f, "id"))); refresh(); }
export async function moderateReview(f: FormData) { await requireAdmin(); const db = await getDb(), id = s(f, "id"); if (s(f, "do") === "approve") await db.update(t.reviews).set({ approved: true }).where(eq(t.reviews.id, id)); else await db.delete(t.reviews).where(eq(t.reviews.id, id)); refresh(); }
export async function removeSubscriber(f: FormData) { await requireAdmin(); await (await getDb()).delete(t.subscribers).where(inArray(t.subscribers.email, [s(f, "email")])); refresh(); }

export async function updateSettings(_: AdminState, f: FormData): Promise<AdminState> {
  await requireAdmin(); const now = await getSettings();
  const zones = [];
  for (const z of now.shippingZones) {
    const freeRaw = s(f, `zone.${z.id}.free`), free = freeRaw ? cents(freeRaw) : null; if (freeRaw && free === null) return { error: `${z.label}: the free shipping amount is not a valid number.` };
    const methods: ShippingMethod[] = [];
    for (const m of z.methods) { const p = cents(s(f, `zone.${z.id}.${m.id}.price`)), a = Number(s(f, `zone.${z.id}.${m.id}.min`)), b = Number(s(f, `zone.${z.id}.${m.id}.max`)); if (p === null || !Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < a) return { error: `${z.label}, ${m.id}: check the price and delivery days.` }; methods.push({ id: m.id, priceCents: p, minDays: a, maxDays: b }); }
    zones.push({ ...z, freeFromCents: free, methods });
  }
  const rates = { ...now.vat.rates };
  for (const c of EU_COUNTRIES) { const n = Number(s(f, `vat.${c}`).replace(",", ".")); if (!Number.isFinite(n) || n < 0 || n > 40) return { error: `VAT rate for ${c} is not valid.` }; rates[c] = n; }
  const languages = LOCALES.filter((l) => l === "nl" || f.has(`lang.${l}`)) as Locale[], returnDays = Number(s(f, "returnDays"));
  if (!Number.isInteger(returnDays) || returnDays < 14) return { error: "The withdrawal period must be at least 14 days: that is the legal minimum in the EU." };
  const url = (k: string) => { const v = s(f, k); return /^https:\/\//.test(v) ? v : ""; };
  await saveSettings({
    announcement: loc(f, "announcement"), shippingZones: zones, vat: { ...now.vat, mode: s(f, "vatMode") === "destination" ? "destination" : "origin", rates }, languages, returnDays,
    company: { legalName: s(f, "c.legalName"), address: s(f, "c.address"), enterpriseNumber: s(f, "c.enterpriseNumber"), vatNumber: s(f, "c.vatNumber"), email: s(f, "c.email"), phone: s(f, "c.phone"), hours: s(f, "c.hours") },
    social: { instagram: url("social.instagram"), tiktok: url("social.tiktok"), pinterest: url("social.pinterest") },
  });
  refresh(); return { ok: "Settings saved. They are live now." };
}
