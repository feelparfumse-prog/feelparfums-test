import "server-only";
import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { and, eq, gte, inArray, ne, sql } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { getDb } from "@/db/client";
import { orderItems, orders, products, variants, type Address } from "@/db/schema";
import { MAX_QTY } from "@/config/commerce";
import { SITE, type Locale } from "@/config/site";
import type { OrderWithItems, PaymentResult } from "@/payments";
import { computeTotals } from "./pricing";
import { getProducts, toCard } from "./catalog";
import { getSettings } from "./settings";
import { sendEmail } from "./email";
import { moneyExact } from "./format";
import type { Quote, QuoteLine } from "./types";

export type CartLine = { variantId: string; quantity: number };

/** Prices always come from the database. The browser only says what and how many. */
export async function quoteCart(cart: CartLine[], country: string, methodId: string | null, locale: Locale): Promise<Quote> {
  const [all, settings, t] = await Promise.all([getProducts(), getSettings(), getTranslations({ locale, namespace: "facets" })]);
  const lines: QuoteLine[] = [], removed: string[] = [], adjusted: string[] = [];
  for (const { variantId, quantity } of cart) {
    const p = all.find((x) => x.variants.some((v) => v.id === variantId)), v = p?.variants.find((x) => x.id === variantId);
    if (!p || !v || v.stock < 1) { removed.push(variantId); continue; }
    const q = Math.min(quantity, v.stock, MAX_QTY); if (q < quantity) adjusted.push(variantId);
    lines.push({ variantId, slug: p.slug, name: p.name, brand: p.brand.name, image: p.images[0]?.src ?? "/brand/monogram.svg", volumeMl: v.volumeMl, unitCents: v.priceCents, quantity: q, stock: v.stock, lineCents: v.priceCents * q });
  }
  const totals = computeTotals(lines, country, methodId, settings);
  const inCart = new Set(lines.map((l) => l.slug));
  const suggestions = all.filter((p) => !inCart.has(p.slug) && p.variants.some((v) => v.stock > 0)).sort((a, b) => b.popularity - a.popularity).slice(0, 3).map((p) => toCard(p, t(`concentration.${p.concentration}`)));
  return { ...totals, lines, removed, adjusted, methods: totals.methods.map(({ id, costCents, minDays, maxDays }) => ({ id, costCents, minDays, maxDays })), suggestions };
}

const orderNumber = () => { const d = new Date(); return `FP${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}-${Array.from({ length: 6 }, () => "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"[randomInt(32)]).join("")}`; };

export const getOrder = async (where: { id: string } | { token: string } | { checkoutId: string }): Promise<OrderWithItems | null> => {
  const db = await getDb();
  return (await db.query.orders.findFirst({ where: "id" in where ? eq(orders.id, where.id) : "token" in where ? eq(orders.accessToken, where.token) : eq(orders.checkoutId, where.checkoutId), with: { items: true } })) ?? null;
};

export async function createOrder(i: { checkoutId: string; email: string; address: Address; locale: Locale; userId: string | null; quote: Quote; hasProvider: boolean; providerId: string | null }): Promise<OrderWithItems> {
  const db = await getDb(), id = orderNumber(), { quote: q } = i;
  await db.transaction(async (tx) => {
    const made = await tx.insert(orders).values({
      id, accessToken: randomBytes(24).toString("base64url"), checkoutId: i.checkoutId, userId: i.userId, email: i.email, address: i.address, locale: i.locale,
      status: "pending_payment", paymentStatus: i.hasProvider ? "open" : "not_configured", paymentProvider: i.providerId, shippingMethod: q.methodId ?? "standard",
      subtotalCents: q.subtotalCents, shippingCents: q.shippingCents, vatRate: q.vatRate, vatCents: q.vatCents, totalCents: q.totalCents,
    }).onConflictDoNothing({ target: orders.checkoutId }).returning();
    if (!made.length) return; // the same checkout was submitted twice
    await tx.insert(orderItems).values(q.lines.map((l) => ({ id: randomUUID(), orderId: id, variantId: l.variantId, name: l.name, brand: l.brand, image: l.image, volumeMl: l.volumeMl, unitCents: l.unitCents, quantity: l.quantity })));
  });
  return (await getOrder({ checkoutId: i.checkoutId }))!;
}
export async function setPaymentRef(id: string, ref: string) { await (await getDb()).update(orders).set({ paymentRef: ref }).where(eq(orders.id, id)); }

/**
 * Applies what the payment provider reports. Safe to call repeatedly: webhooks and the status page may both arrive.
 * Stock leaves the shelf exactly once, at the moment an order becomes paid.
 */
export async function applyPayment(r: PaymentResult): Promise<void> {
  const db = await getDb();
  const order = (await db.query.orders.findFirst({ where: eq(orders.paymentRef, r.ref), with: { items: true } })) ?? (r.orderId ? await getOrder({ id: r.orderId }) : null);
  if (!order) return;
  if (order.paymentRef && order.paymentRef !== r.ref) {
    // An older payment page for the same order. Only money that actually arrived matters.
    if (r.status !== "paid") return;
    if (order.paymentStatus === "paid") { await db.update(orders).set({ needsAttention: true }).where(eq(orders.id, order.id)); return; }
    await setPaymentRef(order.id, r.ref);
  }
  if (r.status === "paid") {
    if (r.amountCents !== order.totalCents) { console.error(`Amount mismatch on ${order.id}`); await db.update(orders).set({ needsAttention: true }).where(eq(orders.id, order.id)); return; }
    const first = await db.transaction(async (tx) => {
      const won = await tx.update(orders).set({ paymentStatus: "paid", status: "paid" }).where(and(eq(orders.id, order.id), inArray(orders.paymentStatus, ["open", "failed", "expired", "not_configured"]))).returning();
      if (!won.length) return false;
      for (const it of order.items) {
        const ok = await tx.update(variants).set({ stock: sql`${variants.stock} - ${it.quantity}` }).where(and(eq(variants.id, it.variantId), gte(variants.stock, it.quantity))).returning();
        if (ok[0]) await tx.update(products).set({ popularity: sql`${products.popularity} + ${it.quantity}` }).where(eq(products.id, ok[0].productId));
        else { await tx.update(variants).set({ stock: 0 }).where(eq(variants.id, it.variantId)); await tx.update(orders).set({ needsAttention: true }).where(eq(orders.id, order.id)); }
      }
      return true;
    });
    if (first) await confirmByEmail(order);
  } else if (r.status === "failed" || r.status === "expired") {
    await db.update(orders).set({ paymentStatus: r.status, status: "cancelled" }).where(and(eq(orders.id, order.id), eq(orders.paymentStatus, "open")));
  } else if (r.status === "refunded") {
    await db.update(orders).set({ paymentStatus: "refunded", status: "refunded" }).where(and(eq(orders.id, order.id), ne(orders.paymentStatus, "refunded")));
  }
}

async function confirmByEmail(o: OrderWithItems) {
  const locale = o.locale as Locale, t = await getTranslations({ locale, namespace: "email" });
  const rows = o.items.map((i) => `${i.quantity} × ${i.name}, ${i.volumeMl} ml   ${moneyExact(i.unitCents * i.quantity, locale)}`).join("\n");
  await sendEmail(o.email, t("orderSubject", { id: o.id }), t("orderBody", { name: o.address.firstName, id: o.id, rows, total: moneyExact(o.totalCents, locale), url: `${SITE.url}/${locale}/checkout/status/${o.accessToken}`, withdraw: `${SITE.url}/${locale}/withdraw` }));
}
