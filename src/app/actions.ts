"use server";
/** Public form actions. Every input is validated on the server and rate limited. */
import { randomUUID } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { getDb } from "@/db/client";
import { messages, orders, reviews, subscribers } from "@/db/schema";
import { SITE } from "@/config/site";
import { date } from "@/lib/format";
import { sendEmail } from "@/lib/email";
import { getSettings } from "@/lib/settings";
import { allow } from "@/lib/request";
import { localeSchema } from "@/lib/validation";
import { endSession, login, register } from "@/lib/auth";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const email = z.email().max(200);
export type FormState = { ok?: true; error?: string; info?: Record<string, string> } | null;

export async function subscribe(_: FormState, f: FormData): Promise<FormState> {
  if (str(f, "website")) return { ok: true }; // honeypot
  const mail = email.safeParse(str(f, "email")), locale = localeSchema.catch("nl").parse(str(f, "locale"));
  if (!mail.success) return { error: "errorEmail" };
  if (f.get("consent") !== "on") return { error: "errorConsent" };
  if (!(await allow("subscribe", 5, 600))) return { error: "error" };
  const t = await getTranslations({ locale, namespace: "newsletter" });
  await (await getDb()).insert(subscribers).values({ email: mail.data.toLowerCase(), locale, consentText: t("consent") }).onConflictDoNothing();
  return { ok: true };
}

export async function sendContact(_: FormState, f: FormData): Promise<FormState> {
  if (str(f, "website")) return { ok: true, info: { email: str(f, "email") } };
  const p = z.object({ name: z.string().min(1).max(120), email, body: z.string().min(3).max(5000), orderId: z.string().max(30) }).safeParse({ name: str(f, "name"), email: str(f, "email"), body: str(f, "message"), orderId: str(f, "order") });
  if (!p.success) return { error: "errorFields" };
  if (!(await allow("contact", 5, 600))) return { error: "error" };
  await (await getDb()).insert(messages).values({ id: randomUUID(), kind: "contact", ...p.data, orderId: p.data.orderId || null });
  const shop = (await getSettings()).company.email;
  if (shop) await sendEmail(shop, `Website: message from ${p.data.name}`, `${p.data.name} <${p.data.email}>\n${p.data.orderId}\n\n${p.data.body}`);
  return { ok: true, info: { email: p.data.email } };
}

/** Online withdrawal function (Belgian Code of Economic Law, art. VI.61/2). */
export async function withdraw(input: { name: string; email: string; order: string; items: string; locale: string }): Promise<{ ref: string; at: string; mailed: boolean } | { error: "error" | "errorServer" }> {
  const p = z.object({ name: z.string().trim().min(1).max(120), email, order: z.string().trim().min(1).max(30), items: z.string().trim().max(1000), locale: localeSchema }).safeParse(input);
  if (!p.success) return { error: "error" };
  if (!(await allow("withdraw", 10, 600))) return { error: "errorServer" };
  const { name, order, items, locale } = p.data, id = randomUUID(), ref = `W-${id.slice(0, 8).toUpperCase()}`, now = new Date(), t = await getTranslations({ locale, namespace: "withdraw" }), m = await getTranslations({ locale, namespace: "email" });
  const what = items || t("whole"), at = date(now, locale, true);
  await (await getDb()).insert(messages).values({ id, kind: "withdrawal", name, email: p.data.email, orderId: order, body: `${ref}\n${t("declare")}\n${what}`, createdAt: now });
  const mailed = await sendEmail(p.data.email, m("withdrawSubject", { ref }), m("withdrawBody", { name, date: at, ref, order, items: what, url: `${SITE.url}/${locale}/returns` }));
  const shop = (await getSettings()).company.email;
  if (shop) await sendEmail(shop, `Withdrawal ${ref}, order ${order}`, `${name} <${p.data.email}>\n${at}\n${what}`);
  return { ref, at, mailed };
}

export async function submitReview(_: FormState, f: FormData): Promise<FormState> {
  const p = z.object({ productId: z.string().max(40), orderId: z.string().min(1).max(30), email, author: z.string().min(1).max(60), rating: z.coerce.number().int().min(1).max(5), body: z.string().min(10).max(1500) })
    .safeParse({ productId: str(f, "productId"), orderId: str(f, "order").toUpperCase(), email: str(f, "email").toLowerCase(), author: str(f, "name"), rating: str(f, "rating"), body: str(f, "body") });
  if (!p.success) return { error: "errorFields" };
  if (!(await allow("review", 8, 600))) return { error: "errorOrder" };
  const db = await getDb(), { email: mail, ...r } = p.data;
  const order = await db.query.orders.findFirst({ where: and(eq(orders.id, r.orderId), eq(orders.email, mail), inArray(orders.status, ["paid", "processing", "shipped", "delivered"]), eq(orders.paymentStatus, "paid")), with: { items: true } });
  const product = await db.query.products.findFirst({ where: (x, o) => o.eq(x.id, r.productId), with: { variants: true } });
  if (!order || !product?.variants.some((v) => order.items.some((i) => i.variantId === v.id))) return { error: "errorOrder" };
  const made = await db.insert(reviews).values({ id: randomUUID(), ...r }).onConflictDoNothing().returning();
  return made.length ? { ok: true } : { error: "errorTwice" };
}

export async function loginCustomer(_: FormState, f: FormData): Promise<FormState> {
  if (!(await allow("login", 10, 900))) return { error: "errorRate" };
  return (await login(str(f, "email"), String(f.get("password") ?? ""), "customer")) ? { ok: true } : { error: "errorLogin" };
}
export async function registerCustomer(_: FormState, f: FormData): Promise<FormState> {
  const p = z.object({ name: z.string().min(1).max(120), email, password: z.string().min(10).max(200) }).safeParse({ name: str(f, "name"), email: str(f, "email"), password: String(f.get("password") ?? "") });
  if (!p.success) return { error: "errorFields" };
  if (!(await allow("register", 5, 900))) return { error: "errorRate" };
  return (await register(p.data.email, p.data.password, p.data.name)) ? { ok: true } : { error: "errorRegister" };
}
export async function logout() { await endSession(); }
