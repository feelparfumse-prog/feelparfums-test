import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSettings } from "@/lib/settings";
import { PAYMENT_METHODS } from "@/payments";
import { Logo } from "@/components/brand/logo";
import { ConsentButton } from "@/components/consent/consent";
import { NewsletterForm } from "./newsletter-form";

export async function Footer() {
  const [t, n, c, k, s] = await Promise.all([getTranslations("footer"), getTranslations("nav"), getTranslations("company"), getTranslations("contact"), getSettings()]);
  const col = "space-y-2.5 text-sm text-[#d6cdc0]", h = "mb-5 font-serif text-xl text-ivory", todo = (v: string, label: string) => v || `[${label}: ${k("placeholder")}]`;
  return (
    <footer className="on-dark bg-ink text-ivory">
      <div className="wrap grid gap-x-8 gap-y-14 pt-20 pb-14 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-4 lg:pr-12">
          <Logo variant="stacked" className="h-20 w-auto" />
          <p className="mt-8 max-w-sm text-sm text-[#d6cdc0]">{t("description")}</p>
          <div className="mt-10 max-w-sm"><h2 className="mb-3 font-serif text-xl">{t("newsletter")}</h2><NewsletterForm id="footer" dark /></div>
        </div>
        <nav aria-labelledby="f-shop" className="lg:col-span-2"><h2 id="f-shop" className={h}>{t("shop")}</h2><ul className={col}>
          <li><Link className="link-quiet" href="/shop">{t("allFragrances")}</Link></li>{(["women", "men", "unisex", "niche"] as const).map((g) => <li key={g}><Link className="link-quiet" href={`/collections/${g}`}>{n(g)}</Link></li>)}<li><Link className="link-quiet" href="/collections/new-arrivals">{n("new")}</Link></li><li><Link className="link-quiet" href="/about">{n("about")}</Link></li></ul></nav>
        <nav aria-labelledby="f-service" className="lg:col-span-3"><h2 id="f-service" className={h}>{t("service")}</h2><ul className={col}>
          {([["shipping", "/shipping"], ["returns", "/returns"], ["faq", "/faq"], ["withdraw", "/withdraw"], ["contact", "/contact"]] as const).map(([key, href]) => <li key={key}><Link className="link-quiet" href={href}>{t(key)}</Link></li>)}</ul>
          <h2 className={`${h} mt-10`}>{t("legal")}</h2><ul className={col}>{([["terms", "/terms"], ["privacy", "/privacy"], ["cookies", "/cookies"]] as const).map(([key, href]) => <li key={key}><Link className="link-quiet" href={href}>{t(key)}</Link></li>)}<li><ConsentButton className="link-quiet">{t("cookieSettings")}</ConsentButton></li></ul></nav>
        <div className="lg:col-span-3"><h2 className={h}>{t("contact")}</h2>
          <address className="space-y-2.5 text-sm text-[#d6cdc0] not-italic"><p>{todo(s.company.legalName, c("legalName"))}</p><p className="whitespace-pre-line">{todo(s.company.address, c("address"))}</p><p>{s.company.email ? <a className="link-quiet" href={`mailto:${s.company.email}`}>{s.company.email}</a> : todo("", c("email"))}</p><p>{s.company.phone ? <a className="link-quiet" href={`tel:${s.company.phone.replace(/\s/g, "")}`}>{s.company.phone}</a> : todo("", c("phone"))}</p></address>
          <h2 className={`${h} mt-10`}>{t("follow")}</h2><ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#d6cdc0]">{(["instagram", "tiktok", "pinterest"] as const).filter((x) => s.social[x]).map((x) => <li key={x}><a className="link-quiet" href={s.social[x]} target="_blank" rel="noopener noreferrer">{{ instagram: "Instagram", tiktok: "TikTok", pinterest: "Pinterest" }[x]}</a></li>)}</ul></div>
      </div>
      <div className="border-t border-charcoal"><div className="wrap flex flex-col gap-6 py-8 text-xs text-[#b9afa1] lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl space-y-1"><p>{t("demo")}</p><p>{t("vat")} © {new Date().getFullYear()} FEEL PARFUMS</p></div>
        <ul aria-label={t("payments")} className="flex flex-wrap gap-2">{PAYMENT_METHODS.map((m) => <li key={m} className="grid h-8 place-items-center border border-[#57514a] px-2.5 font-medium text-[#d6cdc0]">{m}</li>)}</ul>
      </div></div>
    </footer>
  );
}
