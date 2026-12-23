import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSettings } from "@/lib/settings";
import { PAYMENT_METHODS } from "@/payments";
import { Logo } from "@/components/brand/logo";
import { ConsentButton } from "@/components/consent/consent";
import { NewsletterForm } from "./newsletter-form";

export async function Footer() {
  const [t, n, c, k, s] = await Promise.all([getTranslations("footer"), getTranslations("nav"), getTranslations("company"), getTranslations("contact"), getSettings()]);
  const col = "space-y-3 text-sm text-[#d6cdc0]", h = "mb-5 font-serif text-title text-ivory", todo = (v: string, label: string) => v || `[${label}: ${k("placeholder")}]`;
  return (
    <footer className="on-dark overflow-hidden bg-ink text-ivory">
      <div className="wrap grid gap-14 pt-20 pb-16 lg:grid-cols-12 lg:gap-x-6 lg:pt-32 lg:pb-24">
        <div className="lg:col-span-5 lg:pr-16"><p className="max-w-lg font-serif text-h3 font-light">{t("description")}</p><div className="mt-12 max-w-sm"><h2 className="mb-3 font-serif text-xl">{t("newsletter")}</h2><NewsletterForm id="footer" dark /></div></div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:col-span-7 lg:grid-cols-3">
          <nav aria-labelledby="f-shop"><h2 id="f-shop" className={h}>{t("shop")}</h2><ul className={col}>
            <li><Link className="link-quiet" href="/shop">{t("allFragrances")}</Link></li>{(["women", "men", "unisex", "niche"] as const).map((g) => <li key={g}><Link className="link-quiet" href={`/collections/${g}`}>{n(g)}</Link></li>)}<li><Link className="link-quiet" href="/collections/new-arrivals">{n("new")}</Link></li><li><Link className="link-quiet" href="/about">{n("about")}</Link></li></ul></nav>
          <nav aria-labelledby="f-service"><h2 id="f-service" className={h}>{t("service")}</h2><ul className={col}>
            {([["shipping", "/shipping"], ["returns", "/returns"], ["faq", "/faq"], ["withdraw", "/withdraw"], ["contact", "/contact"]] as const).map(([key, href]) => <li key={key}><Link className="link-quiet" href={href}>{t(key)}</Link></li>)}</ul></nav>
          <div><h2 className={h}>{t("contact")}</h2>
            <address className="space-y-3 text-sm text-[#d6cdc0] not-italic"><p>{todo(s.company.legalName, c("legalName"))}</p><p className="whitespace-pre-line">{todo(s.company.address, c("address"))}</p><p>{s.company.email ? <a className="link-quiet" href={`mailto:${s.company.email}`}>{s.company.email}</a> : todo("", c("email"))}</p><p>{s.company.phone ? <a className="link-quiet" href={`tel:${s.company.phone.replace(/\s/g, "")}`}>{s.company.phone}</a> : todo("", c("phone"))}</p></address></div>
          <nav aria-labelledby="f-legal"><h2 id="f-legal" className={h}>{t("legal")}</h2><ul className={col}>{([["terms", "/terms"], ["privacy", "/privacy"], ["cookies", "/cookies"]] as const).map(([key, href]) => <li key={key}><Link className="link-quiet" href={href}>{t(key)}</Link></li>)}<li><ConsentButton className="link-quiet">{t("cookieSettings")}</ConsentButton></li></ul></nav>
          <div><h2 className={h}>{t("follow")}</h2><ul className={col}>{(["instagram", "tiktok", "pinterest"] as const).filter((x) => s.social[x]).map((x) => <li key={x}><a className="link-quiet" href={s.social[x]} target="_blank" rel="noopener noreferrer">{{ instagram: "Instagram", tiktok: "TikTok", pinterest: "Pinterest" }[x]}</a></li>)}</ul></div>
          <div><h2 className={h}>{t("payments")}</h2><ul className="flex flex-wrap gap-1.5 text-xs">{PAYMENT_METHODS.map((m) => <li key={m} className="grid h-8 place-items-center border border-[#57514a] px-2.5 font-medium text-[#d6cdc0]">{m}</li>)}</ul></div>
        </div>
      </div>
      <div className="wrap"><Logo className="h-auto w-full text-champagne" /></div>
      <div className="wrap flex flex-col gap-1 pt-10 pb-8 text-xs text-[#b9afa1] lg:flex-row lg:justify-between lg:pt-14"><p>{t("demo")}</p><p>{t("vat")} © {new Date().getFullYear()} FEEL PARFUMS</p></div>
    </footer>
  );
}
