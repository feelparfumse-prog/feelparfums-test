/** Brand-level constants. Business details that change (address, VAT number…) live in Admin → Settings. */
export const SITE = {
  name: "FEEL PARFUMS",
  slogan: "Fragrance is an emotion.",
  url: (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Search engines are kept out until you set SITE_INDEXABLE=true at launch. */
  indexable: process.env.SITE_INDEXABLE === "true",
} as const;

export const LOCALES = ["nl", "fr", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "nl";
/** Belgian regional formats: prices and dates follow local conventions. */
export const INTL_LOCALE: Record<Locale, string> = { nl: "nl-BE", fr: "fr-BE", en: "en-BE" };
export const OG_LOCALE: Record<Locale, string> = { nl: "nl_BE", fr: "fr_BE", en: "en_GB" };

/** Text in all three languages. */
export type Localized = Record<Locale, string>;
export type LocalizedList = Record<Locale, string[]>;
