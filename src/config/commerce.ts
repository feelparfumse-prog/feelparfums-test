import type { Locale, Localized } from "./site";

export const GENDERS = ["women", "men", "unisex"] as const;
export const CONCENTRATIONS = ["extrait", "edp", "edt"] as const;
export const FAMILIES = ["floral", "woody", "amber", "citrus", "aromatic", "aquatic", "leather", "green"] as const;
export const MOODS = ["tender", "bright", "calm", "nostalgic", "bold", "mysterious"] as const;
export type Gender = (typeof GENDERS)[number];
export type Concentration = (typeof CONCENTRATIONS)[number];
export type Family = (typeof FAMILIES)[number];
export type Mood = (typeof MOODS)[number];

export const EU_COUNTRIES = ["BE", "NL", "LU", "FR", "DE", "AT", "BG", "CY", "CZ", "DK", "EE", "ES", "FI", "GR", "HR", "HU", "IE", "IT", "LT", "LV", "MT", "PL", "PT", "RO", "SE", "SI", "SK"] as const;
export type Country = (typeof EU_COUNTRIES)[number];

export const ORDER_STATUSES = ["pending_payment", "paid", "processing", "shipped", "delivered", "cancelled", "refunded"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const PAYMENT_STATUSES = ["not_configured", "open", "paid", "failed", "expired", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const MAX_QTY = 10;

export type ShippingMethod = { id: "standard" | "express"; priceCents: number; minDays: number; maxDays: number };
export type ShippingZone = { id: string; label: string; countries: Country[]; freeFromCents: number | null; methods: ShippingMethod[] };

export type StoreSettings = {
  announcement: Localized;
  shippingZones: ShippingZone[];
  vat: {
    /** origin: Belgian rate everywhere. destination: the customer's national rate (EU One Stop Shop). */
    mode: "origin" | "destination";
    originCountry: Country;
    rates: Record<Country, number>;
  };
  languages: Locale[];
  returnDays: number;
  company: { legalName: string; address: string; enterpriseNumber: string; vatNumber: string; email: string; phone: string; hours: string };
  social: { instagram: string; tiktok: string; pinterest: string };
};

/** Used on first start and as fallback. After that, edit these in Admin → Settings. */
export const DEFAULT_SETTINGS: StoreSettings = {
  announcement: {
    nl: "Gratis verzending vanaf {amount}",
    fr: "Livraison offerte dès {amount}",
    en: "Complimentary shipping on orders over {amount}",
  },
  shippingZones: [
    { id: "be", label: "Belgium", countries: ["BE"], freeFromCents: 7500, methods: [
      { id: "standard", priceCents: 495, minDays: 1, maxDays: 2 }, { id: "express", priceCents: 995, minDays: 1, maxDays: 1 }] },
    { id: "near", label: "Neighbouring countries", countries: ["NL", "LU", "FR", "DE"], freeFromCents: 7500, methods: [
      { id: "standard", priceCents: 795, minDays: 2, maxDays: 4 }, { id: "express", priceCents: 1495, minDays: 1, maxDays: 2 }] },
    { id: "eu", label: "Rest of the European Union", countries: ["AT", "BG", "CY", "CZ", "DK", "EE", "ES", "FI", "GR", "HR", "HU", "IE", "IT", "LT", "LV", "MT", "PL", "PT", "RO", "SE", "SI", "SK"], freeFromCents: 7500, methods: [
      { id: "standard", priceCents: 1295, minDays: 3, maxDays: 7 }] },
  ],
  vat: {
    mode: "origin",
    originCountry: "BE",
    // Standard rates checked in December 2026. Confirm with your accountant before launch.
    rates: { AT: 20, BE: 21, BG: 20, CY: 19, CZ: 21, DE: 19, DK: 25, EE: 24, ES: 21, FI: 25.5, FR: 20, GR: 24, HR: 25, HU: 27, IE: 23, IT: 22, LT: 21, LU: 17, LV: 21, MT: 18, NL: 21, PL: 23, PT: 23, RO: 21, SE: 25, SI: 22, SK: 23 },
  },
  languages: ["nl", "fr", "en"],
  returnDays: 14,
  company: { legalName: "", address: "", enterpriseNumber: "", vatNumber: "", email: "", phone: "", hours: "" },
  social: { instagram: "https://www.instagram.com/", tiktok: "https://www.tiktok.com/", pinterest: "https://www.pinterest.com/" },
};
