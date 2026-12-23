/** Pure cart arithmetic. Used by the server for quotes and orders, and covered by unit tests. */
import type { ShippingMethod, StoreSettings } from "@/config/commerce";

export type PricedLine = { unitCents: number; quantity: number };
export type Totals = {
  subtotalCents: number; shippingCents: number; vatRate: number; vatCents: number; totalCents: number;
  methods: (ShippingMethod & { costCents: number })[]; methodId: string | null;
  freeFromCents: number | null; toFreeCents: number;
};

export const zoneFor = (country: string, s: Pick<StoreSettings, "shippingZones">) => s.shippingZones.find((z) => (z.countries as string[]).includes(country)) ?? null;

export function vatRateFor(country: string, vat: StoreSettings["vat"]): number {
  const code = vat.mode === "destination" && country in vat.rates ? country : vat.originCountry;
  return vat.rates[code as keyof typeof vat.rates];
}

/** VAT contained in a VAT-inclusive amount. */
export const includedVat = (grossCents: number, rate: number) => grossCents - Math.round(grossCents / (1 + rate / 100));

export function computeTotals(lines: PricedLine[], country: string, methodId: string | null, s: Pick<StoreSettings, "shippingZones" | "vat">): Totals {
  const subtotalCents = lines.reduce((n, l) => n + l.unitCents * l.quantity, 0);
  const zone = zoneFor(country, s);
  const free = zone?.freeFromCents ?? null;
  const reached = free !== null && subtotalCents >= free;
  // The free-shipping threshold applies to standard delivery only.
  const methods = (zone?.methods ?? []).map((m) => ({ ...m, costCents: m.id === "standard" && reached ? 0 : m.priceCents }));
  const method = methods.find((m) => m.id === methodId) ?? methods[0] ?? null;
  const shippingCents = lines.length && method ? method.costCents : 0;
  const totalCents = subtotalCents + shippingCents;
  const vatRate = vatRateFor(country, s.vat);
  return {
    subtotalCents, shippingCents, vatRate, vatCents: includedVat(totalCents, vatRate), totalCents, methods, methodId: method?.id ?? null,
    freeFromCents: free, toFreeCents: free === null ? 0 : Math.max(0, free - subtotalCents),
  };
}
