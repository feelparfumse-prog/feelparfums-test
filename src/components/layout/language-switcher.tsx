"use client";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/config/site";
import { Link, usePathname } from "@/i18n/navigation";
const NAMES: Record<Locale, string> = { nl: "Nederlands", fr: "Français", en: "English" };
/** Stays on the same page, filters included, when the language changes. */
export function LanguageSwitcher({ languages, className = "" }: { languages: Locale[]; className?: string }) {
  const now = useLocale(), path = usePathname(), qs = useSearchParams().toString(), t = useTranslations("nav");
  return (
    <nav aria-label={t("language")} className={className}>
      <ul className="flex items-center text-xs">
        {languages.map((l, i) => (
          <li key={l} className="flex items-center">
            {i > 0 && <span aria-hidden="true" className="text-champagne">/</span>}
            <Link href={qs ? `${path}?${qs}` : path} locale={l} lang={l} hrefLang={l} aria-label={NAMES[l]} aria-current={l === now ? "true" : undefined} className={`grid h-11 min-w-9 place-items-center px-1.5 ${l === now ? "font-semibold" : "text-stone hover:text-ink"}`}>{l.toUpperCase()}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
