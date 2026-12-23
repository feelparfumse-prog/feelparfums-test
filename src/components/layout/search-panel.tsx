"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { money } from "@/lib/format";
import type { CardProduct } from "@/lib/types";
import { SearchIcon } from "@/components/ui/icons";

export function SearchPanel({ onNavigate }: { onNavigate: () => void }) {
  const t = useTranslations("search"), p = useTranslations("product"), locale = useLocale(), router = useRouter();
  const [q, setQ] = useState(""), [res, setRes] = useState<{ q: string; total: number; items: CardProduct[]; error?: boolean } | null>(null), term = q.trim();
  useEffect(() => {
    if (!term) return;
    const ctl = new AbortController(), id = setTimeout(() => {
      fetch(`/api/search?locale=${locale}&q=${encodeURIComponent(term)}`, { signal: ctl.signal }).then((r) => (r.ok ? r.json() : Promise.reject(new Error("search")))).then((d) => setRes({ q: term, ...d })).catch((e: Error) => { if (e.name !== "AbortError") setRes({ q: term, total: 0, items: [], error: true }); });
    }, 180);
    return () => { clearTimeout(id); ctl.abort(); };
  }, [term, locale]);
  const live = term && res ? res : null;
  return (
    <div className="wrap overflow-y-auto pt-8 pb-12 lg:pt-14 lg:pb-20">
      <form role="search" className="mx-auto max-w-5xl" onSubmit={(e) => { e.preventDefault(); if (term) { router.push(`/shop?q=${encodeURIComponent(term)}`); onNavigate(); } }}>
        <label htmlFor="site-search" className="mb-4 block font-serif text-h2">{t("title")}</label>
        <div className="flex items-center gap-3 border-b border-ink"><SearchIcon /><input id="site-search" type="search" autoFocus autoComplete="off" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} placeholder={t("placeholder")} className="h-14 w-full bg-transparent text-lg placeholder:text-stone focus:outline-none" /></div>
        {!term && <p className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-2 text-sm"><span className="text-stone">{t("try")}</span>{t("terms").split(", ").map((w) => <button type="button" key={w} className="link py-1" onClick={() => setQ(w)}>{w}</button>)}</p>}
        <div aria-live="polite" className="mt-8">
          {live && (live.error ? <p className="text-wine">{t("error")}</p> : live.total === 0 ? <p className="text-stone">{t("none", { q: live.q })}</p> : <>
            <p className="mb-5 text-sm text-stone">{t("count", { count: live.total })}</p>
            <ul className="grid gap-x-5 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">{live.items.map((i) => <li key={i.id}><Link href={`/product/${i.slug}`} onClick={onNavigate} className="group flex gap-4 lg:block"><span className="relative block aspect-[4/5] w-20 flex-none overflow-hidden bg-beige lg:w-full"><Image src={i.image} alt="" fill sizes="(min-width: 64rem) 15rem, 5rem" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" /></span><span className="block self-center lg:mt-3"><span className="block text-xs text-stone">{i.brand}</span><span className="block font-serif text-xl leading-tight">{i.name}</span><span className="text-sm">{i.multiple ? p("from", { price: money(i.fromCents, locale) }) : money(i.fromCents, locale)}</span></span></Link></li>)}</ul>
            {live.total > live.items.length && <button type="submit" className="btn btn-outline mt-8">{t("all")}</button>}
          </>)}
        </div>
      </form>
    </div>
  );
}
