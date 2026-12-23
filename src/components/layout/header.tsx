"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { CONCENTRATIONS, FAMILIES, MOODS } from "@/config/commerce";
import type { Locale } from "@/config/site";
import { Link, usePathname } from "@/i18n/navigation";
import { drawer, useCart, useHydrated, useWishlist } from "@/lib/store";
import { Logo } from "@/components/brand/logo";
import { BagIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { LanguageSwitcher } from "./language-switcher";
import { NAV } from "./nav-links";
import { SearchPanel } from "./search-panel";

const Dot = ({ n }: { n: number }) => n > 0 ? <span aria-hidden="true" className="absolute top-1 right-0.5 grid h-4 min-w-4 place-items-center bg-ink px-1 text-[0.625rem] leading-none font-medium text-ivory tabular-nums">{n}</span> : null;

export function Header({ languages }: { languages: Locale[] }) {
  const t = useTranslations("nav"), f = useTranslations("facets"), path = usePathname(), ready = useHydrated();
  const count = useCart().reduce((n, i) => n + i.quantity, 0), wishes = useWishlist().length;
  // Panels belong to the page they were opened on, so navigating closes them.
  const [panel, setPanel] = useState<{ what: "menu" | "search" | "shop"; at: string } | null>(null);
  const open = panel?.at === path ? panel.what : null, show = (what: "menu" | "search" | "shop") => setPanel({ what, at: path }), hide = () => setPanel(null);
  const shopRef = useRef<HTMLLIElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const hover = (on: boolean) => { clearTimeout(timer.current); timer.current = setTimeout(() => (on ? show("shop") : open === "shop" && hide()), on ? 90 : 180); };
  const bag = t("bagCount", { count: ready ? count : 0 });

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ivory">
      <div className="wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:h-20">
        <div className="-ml-2.5 flex items-center lg:-ml-1.5">
          <button type="button" className="icon-btn lg:hidden" aria-label={t("menu")} aria-haspopup="dialog" onClick={() => show("menu")}><MenuIcon /></button>
          <Suspense fallback={null}><LanguageSwitcher languages={languages} className="hidden lg:block" /></Suspense>
        </div>
        <Link href="/" aria-label="FEEL PARFUMS" className="py-2"><Logo className="h-[.82rem] w-auto min-[22.5rem]:h-[.95rem] lg:h-6" /></Link>
        <div className="-mr-2.5 flex items-center justify-end">
          <button type="button" className="icon-btn" aria-label={t("search")} aria-haspopup="dialog" onClick={() => show("search")}><SearchIcon /></button>
          <Link href="/account" className="icon-btn max-lg:hidden" aria-label={t("account")}><UserIcon /></Link>
          <Link href="/wishlist" className="icon-btn max-lg:hidden" aria-label={t("wishlist")}><HeartIcon /><Dot n={ready ? wishes : 0} /></Link>
          <button type="button" className="icon-btn" aria-label={bag} aria-haspopup="dialog" onClick={() => drawer.set(true)}><BagIcon /><Dot n={ready ? count : 0} /></button>
        </div>
      </div>
      <nav aria-label={t("main")} className="relative max-lg:hidden" onKeyDown={(e) => { if (e.key === "Escape" && open === "shop") { hide(); shopRef.current?.querySelector("button")?.focus(); } }}>
        <ul className="wrap flex justify-center gap-9 pb-4 text-sm xl:gap-12">
          {NAV.map(({ key, href }) => key === "shop" ? (
            <li key={key} ref={shopRef} onMouseEnter={() => hover(true)} onMouseLeave={() => hover(false)} onBlur={(e) => { if (open === "shop" && !e.currentTarget.contains(e.relatedTarget)) hide(); }}>
              <span className="flex items-center gap-1">
                <Link href={href} className="link-quiet" aria-current={path === href ? "page" : undefined}>{t(key)}</Link>
                <button type="button" aria-expanded={open === "shop"} aria-controls="shop-panel" aria-label={`${t("shop")}: ${t("menu")}`} onClick={() => (open === "shop" ? hide() : show("shop"))} className="-my-2 grid size-6 place-items-center"><span aria-hidden="true" className={`block size-1.5 rotate-45 border-r border-b border-ink transition-transform duration-300 ${open === "shop" ? "translate-y-0.5 -rotate-135" : ""}`} /></button>
              </span>
              <div id="shop-panel" className={`absolute inset-x-0 top-full border-t border-b border-line bg-ivory transition-[opacity,visibility] duration-300 ${open === "shop" ? "visible opacity-100" : "invisible opacity-0"}`}>
                <div className="wrap grid grid-cols-[1.3fr_1fr_1fr_1.2fr] gap-10 py-12">
                  <div><p className="mb-4 text-stone">{f("mood.label")}</p><ul className="space-y-1.5 font-serif text-[1.75rem] leading-tight">{MOODS.map((m) => <li key={m}><Link href={`/shop?mood=${m}`} className="link-quiet">{f(`mood.${m}`)}</Link></li>)}</ul></div>
                  <div><p className="mb-4 text-stone">{f("family.label")}</p><ul className="space-y-2.5">{FAMILIES.map((m) => <li key={m}><Link href={`/shop?family=${m}`} className="link-quiet">{f(`family.${m}`)}</Link></li>)}</ul></div>
                  <div><p className="mb-4 text-stone">{f("concentration.label")}</p><ul className="space-y-2.5">{CONCENTRATIONS.map((m) => <li key={m}><Link href={`/shop?concentration=${m}`} className="link-quiet">{f(`concentration.${m}`)}</Link></li>)}</ul></div>
                  <Link href="/shop" tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] overflow-hidden"><Image src="/images/campaign/collection.jpg" alt="" fill sizes="26rem" className="object-cover" loading="lazy" /></Link>
                </div>
              </div>
            </li>
          ) : <li key={key}><Link href={href} className="link-quiet" aria-current={path === href ? "page" : undefined}>{t(key)}</Link></li>)}
        </ul>
      </nav>

      <Sheet open={open === "menu"} onClose={hide} side="left" label={t("menu")} heading={<Logo className="h-4 w-auto" />}>
        <div className="flex flex-1 flex-col overflow-y-auto px-6 pt-6 pb-8">
          <nav aria-label={t("main")}><ul className="space-y-1">{NAV.map(({ key, href }) => <li key={key}><Link href={href} onClick={hide} aria-current={path === href ? "page" : undefined} className="block py-1.5 font-serif text-[2rem] leading-tight aria-[current=page]:text-bronze">{t(key)}</Link></li>)}</ul></nav>
          <div className="mt-8 border-t border-line pt-6"><p className="mb-3 text-sm text-stone">{f("mood.label")}</p><ul className="flex flex-wrap gap-2">{MOODS.map((m) => <li key={m}><Link href={`/shop?mood=${m}`} onClick={hide} className="block border border-line px-3.5 py-2.5 text-sm">{f(`mood.${m}`)}</Link></li>)}</ul></div>
          <div className="mt-auto flex items-end justify-between pt-10">
            <ul className="text-sm">{([["account", "/account"], ["wishlist", "/wishlist"], ["about", "/about"], ["contact", "/contact"]] as const).map(([k, h]) => <li key={k}><Link href={h} onClick={hide} className="block py-2">{t(k)}{k === "wishlist" && ready && wishes > 0 ? ` (${wishes})` : ""}</Link></li>)}</ul>
            <Suspense fallback={null}><LanguageSwitcher languages={languages} /></Suspense>
          </div>
        </div>
      </Sheet>
      <Sheet open={open === "search"} onClose={hide} side="top" label={t("search")} heading={<Logo className="h-4 w-auto lg:h-5" />}>{open === "search" && <SearchPanel onNavigate={hide} />}</Sheet>
    </header>
  );
}
