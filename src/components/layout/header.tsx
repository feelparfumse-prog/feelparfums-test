"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { CONCENTRATIONS, FAMILIES, MOODS, type Mood } from "@/config/commerce";
import type { Locale } from "@/config/site";
import { Link, usePathname } from "@/i18n/navigation";
import { drawer, useCart, useHydrated, useWishlist } from "@/lib/store";
import { Logo } from "@/components/brand/logo";
import { BagIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { LanguageSwitcher } from "./language-switcher";
import { NAV } from "./nav-links";
import { SearchPanel } from "./search-panel";

const Dot = ({ n }: { n: number }) => n > 0 ? <span aria-hidden="true" className="absolute top-1 right-0 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[0.625rem] leading-none font-medium text-ivory tabular-nums">{n}</span> : null;

export function Header({ languages }: { languages: Locale[] }) {
  const t = useTranslations("nav"), f = useTranslations("facets"), path = usePathname(), ready = useHydrated();
  const count = useCart().reduce((n, i) => n + i.quantity, 0), wishes = useWishlist().length;
  // Panels belong to the page they were opened on, so navigating closes them.
  const [panel, setPanel] = useState<{ what: "menu" | "search" | "shop"; at: string } | null>(null), [mood, setMood] = useState<Mood>("tender"), [scrolled, setScrolled] = useState(false);
  const open = panel?.at === path ? panel.what : null, show = (what: "menu" | "search" | "shop") => setPanel({ what, at: path }), hide = () => setPanel(null);
  const shopRef = useRef<HTMLLIElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { const on = () => setScrolled(window.scrollY > 60); on(); window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on); }, []);
  const hover = (on: boolean) => { clearTimeout(timer.current); timer.current = setTimeout(() => (on ? show("shop") : open === "shop" && hide()), on ? 90 : 220); };
  const bag = t("bagCount", { count: ready ? count : 0 });
  // On the homepage the header floats over the campaign image until the page moves.
  const home = path === "/", clear = home && !scrolled && open !== "shop";

  return (
    <header className={`sticky top-0 z-30 h-16 transition-[background-color,box-shadow] duration-500 lg:h-20 ${home ? "-mb-16 lg:-mb-20" : ""} ${clear ? "bg-transparent" : "bg-ivory"} ${scrolled ? "shadow-[0_1px_0_var(--color-line)]" : ""}`}>
      <div className="wrap grid h-full grid-cols-[1fr_auto_1fr] items-center gap-1.5 min-[22.5rem]:gap-4">
        <div className="flex items-center">
          <button type="button" className="icon-btn -ml-3 xl:hidden" aria-label={t("menu")} aria-haspopup="dialog" onClick={() => show("menu")}><MenuIcon /></button>
          <nav aria-label={t("main")} className="max-xl:hidden" onKeyDown={(e) => { if (e.key === "Escape" && open === "shop") { hide(); shopRef.current?.querySelector("button")?.focus(); } }}>
            <ul className="flex items-center gap-3 text-[0.78rem] whitespace-nowrap min-[88rem]:gap-5 min-[88rem]:text-[0.8125rem] 2xl:gap-7">
              {NAV.map(({ key, href }) => key === "shop" ? (
                <li key={key} ref={shopRef} onMouseEnter={() => hover(true)} onMouseLeave={() => hover(false)} onBlur={(e) => { if (open === "shop" && !e.currentTarget.contains(e.relatedTarget)) hide(); }}>
                  <span className="flex items-center gap-1 py-3">
                    <Link href={href} className="link-quiet" aria-current={path === href ? "page" : undefined}>{t(key)}</Link>
                    <button type="button" aria-expanded={open === "shop"} aria-controls="shop-panel" aria-label={`${t("shop")}: ${t("menu")}`} onClick={() => (open === "shop" ? hide() : show("shop"))} className="grid size-6 place-items-center"><span aria-hidden="true" className={`block size-1.5 border-r border-b border-ink transition-transform duration-300 ${open === "shop" ? "translate-y-0.5 -rotate-135" : "rotate-45"}`} /></button>
                  </span>
                  <div id="shop-panel" className={`absolute inset-x-0 top-full overflow-hidden bg-ivory whitespace-normal transition-[clip-path,visibility] duration-600 ease-silk ${open === "shop" ? "visible [clip-path:inset(0)]" : "invisible [clip-path:inset(0_0_100%_0)]"}`}>
                    <div className="grid grid-cols-[1.25fr_1fr_1.15fr]">
                      <div className="py-14 pl-14 2xl:pl-[max(3.5rem,calc((100vw-112rem)/2+3.5rem))]"><p className="mb-5 text-stone">{f("mood.label")}</p><ul className="display font-serif text-[3.25rem] leading-[1.02]">{MOODS.map((m) => <li key={m}><Link href={`/shop?mood=${m}`} onMouseEnter={() => setMood(m)} onFocus={() => setMood(m)} className={`transition-colors duration-300 ${m === mood ? "text-ink" : "text-[#8c795d]"}`}>{f(`mood.${m}`)}</Link></li>)}</ul></div>
                      <div className="grid grid-cols-2 gap-8 py-14 pr-10 text-sm"><div><p className="mb-5 text-stone">{f("family.label")}</p><ul className="space-y-3">{FAMILIES.map((m) => <li key={m}><Link href={`/shop?family=${m}`} className="link-quiet">{f(`family.${m}`)}</Link></li>)}</ul></div><div><p className="mb-5 text-stone">{f("concentration.label")}</p><ul className="space-y-3">{CONCENTRATIONS.map((m) => <li key={m}><Link href={`/shop?concentration=${m}`} className="link-quiet">{f(`concentration.${m}`)}</Link></li>)}</ul></div></div>
                      <Link href={`/shop?mood=${mood}`} tabIndex={-1} aria-hidden="true" className="relative block min-h-110 overflow-hidden bg-beige">{open === "shop" && MOODS.map((m) => <Image key={m} src={`/images/campaign/mood-${m}.jpg`} alt="" fill sizes="36vw" className={`object-cover object-[80%_50%] transition-opacity duration-700 ${m === mood ? "opacity-100" : "opacity-0"}`} />)}</Link>
                    </div>
                  </div>
                </li>
              ) : <li key={key} className={key === "home" ? "max-2xl:hidden" : ""}><Link href={href} className="link-quiet py-3" aria-current={path === href ? "page" : undefined}>{t(key)}</Link></li>)}
            </ul>
          </nav>
        </div>
        <Link href="/" aria-label="FEEL PARFUMS" className="py-3"><Logo className="h-[.82rem] w-auto min-[22.5rem]:h-[.95rem] lg:h-[1.15rem] min-[88rem]:h-[1.3rem]" /></Link>
        <div className="-mr-3 flex items-center justify-end">
          <Suspense fallback={null}><LanguageSwitcher languages={languages} className="mr-3 hidden xl:block" /></Suspense>
          <button type="button" className="icon-btn" aria-label={t("search")} aria-haspopup="dialog" onClick={() => show("search")}><SearchIcon /></button>
          <Link href="/account" className="icon-btn max-lg:hidden" aria-label={t("account")}><UserIcon /></Link>
          <Link href="/wishlist" className="icon-btn max-lg:hidden" aria-label={t("wishlist")}><HeartIcon /><Dot n={ready ? wishes : 0} /></Link>
          <button type="button" className="icon-btn" aria-label={bag} aria-haspopup="dialog" onClick={() => drawer.set(true)}><BagIcon /><Dot n={ready ? count : 0} /></button>
        </div>
      </div>

      <Sheet open={open === "menu"} onClose={hide} side="left" label={t("menu")} heading={<Logo className="h-[.95rem] w-auto" />} className="sheet-full on-dark !bg-ink !text-ivory md:!w-[34rem]">
        <div className="flex flex-1 flex-col overflow-y-auto px-6 pt-7 pb-8">
          <nav aria-label={t("main")}><ul>{NAV.map(({ key, href }) => <li key={key}><Link href={href} onClick={hide} aria-current={path === href ? "page" : undefined} className="display block py-1 font-serif text-[clamp(2.5rem,6.2svh,3.5rem)] leading-[1.04] aria-[current=page]:text-champagne">{t(key)}</Link></li>)}</ul></nav>
          <div className="mt-8"><p className="mb-3 text-sm text-[#b9afa1]">{f("mood.label")}</p><ul className="-mx-6 no-bar flex gap-2.5 overflow-x-auto px-6">{MOODS.map((m) => <li key={m} className="flex-none"><Link href={`/shop?mood=${m}`} onClick={hide} className="relative block h-32 w-26 overflow-hidden"><Image src={`/images/campaign/mood-${m}.jpg`} alt="" fill sizes="7rem" className="object-cover object-[80%_50%]" /><span className="absolute inset-0 bg-linear-to-t from-ink/80 to-ink/0 to-60%" /><span className="absolute bottom-2 left-2.5 font-serif text-lg text-ivory">{f(`mood.${m}`)}</span></Link></li>)}</ul></div>
          <div className="mt-auto flex items-end justify-between pt-8">
            <ul className="grid grid-cols-2 gap-x-7 text-sm">{([["account", "/account"], ["wishlist", "/wishlist"], ["about", "/about"], ["contact", "/contact"]] as const).map(([k, h]) => <li key={k}><Link href={h} onClick={hide} className="block py-2">{t(k)}{k === "wishlist" && ready && wishes > 0 ? ` (${wishes})` : ""}</Link></li>)}</ul>
            <Suspense fallback={null}><LanguageSwitcher languages={languages} dark /></Suspense>
          </div>
        </div>
      </Sheet>
      <Sheet open={open === "search"} onClose={hide} side="top" label={t("search")} heading={<Logo className="h-[.95rem] w-auto lg:h-[1.3rem]" />}>{open === "search" && <SearchPanel onNavigate={hide} />}</Sheet>
    </header>
  );
}
