import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS as S, EU_COUNTRIES } from "@/config/commerce";
import { computeTotals, includedVat, vatRateFor, zoneFor } from "@/lib/pricing";
const line = (unitCents: number, quantity = 1) => ({ unitCents, quantity });
describe("totals", () => {
  it("adds Belgian shipping below the threshold", () => { const t = computeTotals([line(5900)], "BE", null, S); expect(t).toMatchObject({ subtotalCents: 5900, shippingCents: 495, totalCents: 6395, toFreeCents: 1600 }); expect(t.vatCents).toBe(1110); });
  it("ships free exactly at the threshold", () => { expect(computeTotals([line(7500)], "BE", "standard", S).shippingCents).toBe(0); expect(computeTotals([line(7499)], "BE", "standard", S).shippingCents).toBe(495); });
  it("keeps charging for express above the threshold", () => expect(computeTotals([line(20000)], "BE", "express", S).shippingCents).toBe(995));
  it("multiplies quantities", () => expect(computeTotals([line(6200, 3), line(8900, 2)], "BE", null, S).subtotalCents).toBe(36400));
  it("falls back when a method does not exist in the zone", () => expect(computeTotals([line(5000)], "ES", "express", S)).toMatchObject({ methodId: "standard", shippingCents: 1295 }));
  it("charges nothing for an empty cart", () => expect(computeTotals([], "BE", null, S).totalCents).toBe(0));
  it("refuses unknown destinations", () => expect(computeTotals([line(5000)], "US", null, S).methodId).toBeNull());
});
describe("VAT", () => {
  it("extracts VAT from inclusive prices", () => { expect(includedVat(12100, 21)).toBe(2100); expect(includedVat(12550, 25.5)).toBe(2550); });
  it("uses the Belgian rate by default and the customer's rate under OSS", () => { expect(vatRateFor("HU", S.vat)).toBe(21); expect(vatRateFor("HU", { ...S.vat, mode: "destination" })).toBe(27); });
  it("covers every EU country with a zone and a rate", () => { for (const c of EU_COUNTRIES) { expect(zoneFor(c, S), c).not.toBeNull(); expect(S.vat.rates[c], c).toBeGreaterThanOrEqual(17); } });
});
