import { INTL_LOCALE, type Locale } from "@/config/site";
const cache = new Map<string, Intl.NumberFormat>();
export function money(cents: number, locale: Locale): string {
  const whole = cents % 100 === 0, key = locale + whole;
  if (!cache.has(key)) cache.set(key, new Intl.NumberFormat(INTL_LOCALE[locale], { style: "currency", currency: "EUR", minimumFractionDigits: whole ? 0 : 2 }));
  return cache.get(key)!.format(cents / 100);
}
/** Always two decimals: used in totals, where columns must line up. */
export const moneyExact = (cents: number, locale: Locale) => new Intl.NumberFormat(INTL_LOCALE[locale], { style: "currency", currency: "EUR" }).format(cents / 100);
export const date = (d: Date, locale: Locale, time = false) => new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: "long", ...(time ? { timeStyle: "short" } : {}), timeZone: "Europe/Brussels" }).format(d);
export const countryName = (code: string, locale: Locale) => new Intl.DisplayNames([INTL_LOCALE[locale]], { type: "region" }).of(code) ?? code;
export const slugify = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
