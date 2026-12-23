import { z } from "zod";
import { EU_COUNTRIES, MAX_QTY } from "@/config/commerce";
import { LOCALES } from "@/config/site";

export const localeSchema = z.enum(LOCALES);
export const linesSchema = z.array(z.object({ variantId: z.string().min(1).max(64), quantity: z.number().int().min(1).max(MAX_QTY) })).max(50);
export const cartSchema = z.object({ lines: linesSchema, country: z.enum(EU_COUNTRIES).catch("BE"), method: z.string().max(20).nullable().catch(null), locale: localeSchema });

/** National postal code shapes. Countries not listed get a length check only. */
const POSTAL: Record<string, RegExp> = {
  BE: /^[1-9]\d{3}$/, NL: /^[1-9]\d{3} ?[A-Z]{2}$/, LU: /^(L-?)?\d{4}$/, FR: /^\d{5}$/, DE: /^\d{5}$/, AT: /^\d{4}$/, BG: /^\d{4}$/, CY: /^\d{4}$/, CZ: /^\d{3} ?\d{2}$/, DK: /^\d{4}$/, EE: /^\d{5}$/, ES: /^\d{5}$/, FI: /^\d{5}$/, GR: /^\d{3} ?\d{2}$/, HR: /^\d{5}$/, HU: /^\d{4}$/, IE: /^[A-Z]\d[\dW] ?[A-Z\d]{4}$/, IT: /^\d{5}$/, LT: /^(LT-?)?\d{5}$/, LV: /^(LV-?)?\d{4}$/, MT: /^[A-Z]{3} ?\d{4}$/, PL: /^\d{2}-?\d{3}$/, PT: /^\d{4}-?\d{3}$/, RO: /^\d{6}$/, SE: /^\d{3} ?\d{2}$/, SI: /^\d{4}$/, SK: /^\d{3} ?\d{2}$/,
};
export const validPostal = (code: string, country: string) => { const c = code.trim().toUpperCase(); return country === "BE" ? POSTAL.BE!.test(c) && Number(c) <= 9992 : (POSTAL[country]?.test(c) ?? c.length > 2); };

// Messages are translation keys under checkout.errors.
const text = (max = 100) => z.string().trim().min(1, "required").max(max, "required");
export const addressSchema = z.object({
  firstName: text(), lastName: text(), email: z.string().trim().min(1, "required").pipe(z.email("email")),
  phone: z.string().trim().min(1, "required").regex(/^\+?[\d\s().\/-]{8,20}$/, "phone"),
  country: z.enum(EU_COUNTRIES), street: text(150), houseNumber: text(15), extra: z.string().trim().max(100).default(""), postalCode: text(12), city: text(),
  terms: z.literal(true, "terms"),
}).superRefine((v, c) => { if (!validPostal(v.postalCode, v.country)) c.addIssue({ code: "custom", path: ["postalCode"], message: v.country === "BE" ? "postalBE" : "postal" }); });
export type AddressInput = z.input<typeof addressSchema>;
export const checkoutSchema = z.object({ checkoutId: z.uuid(), lines: linesSchema.min(1), method: z.string().max(20).nullable(), locale: localeSchema, expectedTotal: z.number().int(), address: addressSchema });

/** First error per field. */
export function fieldErrors(e: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of e.issues) { const k = String(i.path.at(-1)); out[k] ??= ["required", "email", "phone", "postalBE", "postal", "terms"].includes(i.message) ? i.message : "required"; }
  return out;
}
