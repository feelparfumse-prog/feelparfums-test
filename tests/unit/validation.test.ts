import { describe, expect, it } from "vitest";
import { addressSchema, fieldErrors, validPostal } from "@/lib/validation";
import nl from "@/messages/nl.json"; import fr from "@/messages/fr.json"; import en from "@/messages/en.json";
const ok = { firstName: "Eva", lastName: "Peeters", email: "eva@example.be", phone: "+32 470 12 34 56", country: "BE", street: "Meir", houseNumber: "12", extra: "", postalCode: "2000", city: "Antwerpen", terms: true };
describe("address", () => {
  it("accepts a Belgian address", () => expect(addressSchema.safeParse(ok).success).toBe(true));
  it.each([["BE", "0999", false], ["BE", "9999", false], ["BE", "1000", true], ["NL", "1012 AB", true], ["NL", "1012", false], ["FR", "75001", true], ["LU", "L-1111", true], ["IE", "D02 X285", true]])("%s %s → %s", (c, p, r) => expect(validPostal(p, c)).toBe(r));
  it("reports every problem by field", () => { const r = addressSchema.safeParse({ ...ok, email: "eva@", phone: "12", postalCode: "123", terms: false, city: "" }); expect(r.success).toBe(false); if (!r.success) expect(fieldErrors(r.error)).toMatchObject({ email: "email", phone: "phone", city: "required", terms: "terms" }); });
});
describe("translations", () => {
  const keys = (o: object, p = ""): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
  const vars = (o: object, p = ""): Record<string, string> => Object.fromEntries(Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? Object.entries(vars(v, `${p}${k}.`)) : [[`${p}${k}`, [...new Set((v as string).match(/\{(\w+)/g))].sort().join()]])));
  it("has the same keys in every language", () => { expect(keys(fr)).toEqual(keys(nl)); expect(keys(en)).toEqual(keys(nl)); });
  it("uses the same variables in every language", () => { for (const o of [fr, en]) for (const k of ["cart.toFree", "email.orderBody", "withdraw.done", "product.delivery"]) expect(vars(o)[k], k).toBe(vars(nl)[k]); });
  it("leaves nothing empty", () => { for (const o of [nl, fr, en]) expect(JSON.stringify(o)).not.toMatch(/:""/); });
});
