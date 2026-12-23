import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { SITE, type Locale } from "@/config/site";
import { routing } from "@/i18n/routing";
import { cormorant, instrument } from "@/lib/fonts";
import { getSettings } from "@/lib/settings";
import { ConsentManager } from "@/components/consent/consent";
import { AtelierMotion } from "@/components/ui/atelier-motion";
import "../globals.css";

// Prices and stock come from the database, so pages are rendered per request.
export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#f3efe7", width: "device-width", initialScale: 1 };
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "meta" });
  return { metadataBase: new URL(SITE.url), title: { default: t("titleDefault"), template: `%s | ${SITE.name}` }, description: t("description"), applicationName: SITE.name };
}
export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale) || !(await getSettings()).languages.includes(locale)) notFound();
  setRequestLocale(locale);
  const [all, t] = await Promise.all([getMessages(), getTranslations("common")]);
  // Only what interactive components need travels to the browser.
  const { meta: _m, about: _a, email: _e, legal: _l, faq: _f, company: _c, footer: _fo, ...messages } = all;
  return (
    <html lang={locale} className={`${cormorant.variable} ${instrument.variable}`} data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="sr-only z-50 bg-ink px-5 py-3 text-ivory focus:not-sr-only focus:fixed focus:top-3 focus:left-3">{t("skip")}</a>
        <NextIntlClientProvider messages={messages}>{children}<AtelierMotion /><ConsentManager /></NextIntlClientProvider>
      </body>
    </html>
  );
}
