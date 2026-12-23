import type { Metadata } from "next";
import { DEFAULT_LOCALE, LOCALES, OG_LOCALE, SITE, type Locale } from "@/config/site";
export const abs = (path: string) => (path.startsWith("http") ? path : `${SITE.url}${path}`);
export const localized = (locale: Locale, path: string) => `${SITE.url}/${locale}${path === "/" ? "" : path}`;

/** Title, description, canonical, hreflang and social tags for one page. */
export function pageMeta(o: { locale: Locale; path: string; title: string; description: string; image?: string; noindex?: boolean; absoluteTitle?: boolean }): Metadata {
  const image = abs(o.image ?? "/images/campaign/og.jpg"), url = localized(o.locale, o.path);
  return {
    title: o.absoluteTitle ? { absolute: o.title } : o.title, description: o.description,
    alternates: { canonical: url, languages: { ...Object.fromEntries(LOCALES.map((l) => [`${l}-BE`, localized(l, o.path)])), "x-default": localized(DEFAULT_LOCALE, o.path) } },
    openGraph: { type: "website", siteName: SITE.name, title: o.title, description: o.description, url, locale: OG_LOCALE[o.locale], images: [{ url: image }] },
    twitter: { card: "summary_large_image", title: o.title, description: o.description, images: [image] },
    ...(o.noindex || !SITE.indexable ? { robots: { index: false, follow: !o.noindex } } : {}),
  };
}
