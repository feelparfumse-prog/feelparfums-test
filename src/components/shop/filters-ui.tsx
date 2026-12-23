"use client";
import { useOptimistic, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { SORTS } from "@/lib/filters";
import { ChevronIcon, CloseIcon, FilterIcon, SearchIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";

export type FacetGroup = { key: string; label: string; options: { value: string; label: string; count: number; on: boolean }[] };
type PanelProps = { groups: FacetGroup[]; min: number | null; max: number | null; q: string; total: number; active: number };

function useFilters() {
  const router = useRouter(), path = usePathname(), sp = useSearchParams(), [pending, start] = useTransition();
  const go = (edit: (p: URLSearchParams) => void, mark?: () => void) => { const p = new URLSearchParams(sp.toString()); edit(p); const s = p.toString().replace(/%2C/g, ","); start(() => { mark?.(); router.replace(s ? `${path}?${s}` : path, { scroll: false }); }); };
  const toggle = (key: string, value: string, mark?: () => void) => go((p) => { const now = (p.get(key) ?? "").split(",").filter(Boolean), next = now.includes(value) ? now.filter((v) => v !== value) : [...now, value]; if (next.length) p.set(key, next.join(",")); else p.delete(key); }, mark);
  const clear = () => go((p) => { for (const k of [...p.keys()]) if (k !== "sort") p.delete(k); });
  return { go, toggle, clear, pending };
}

/** The tick responds at once; the results follow. */
function Option({ o, onToggle }: { o: FacetGroup["options"][number]; onToggle: (mark: () => void) => void }) {
  const [on, setOn] = useOptimistic(o.on);
  return <li><label className="flex min-h-11 items-center gap-3 lg:min-h-10"><input type="checkbox" className="tick" checked={on} onChange={() => onToggle(() => setOn(!on))} /><span className="flex-1">{o.label}</span><span className="text-xs text-stone tabular-nums">{o.count}</span></label></li>;
}
function Panel({ groups, min, max, q, prefix }: PanelProps & { prefix: string }) {
  const t = useTranslations("shop"), f = useTranslations("facets"), { go, toggle, pending } = useFilters();
  const num = "field min-h-11 px-3 text-sm";
  return (
    <div className={`transition-opacity duration-300 ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      <form role="search" className="mb-2" onSubmit={(e) => { e.preventDefault(); const v = String(new FormData(e.currentTarget).get("q") ?? "").trim(); go((p) => (v ? p.set("q", v) : p.delete("q"))); }}>
        <label htmlFor={`${prefix}-q`} className="sr-only">{t("searchLabel")}</label>
        <div className="flex items-center border-b border-ink"><input key={q} id={`${prefix}-q`} name="q" type="search" defaultValue={q} placeholder={t("searchLabel")} className="h-11 w-full min-w-0 bg-transparent text-sm placeholder:text-stone focus:outline-none max-lg:text-base" /><button className="icon-btn -mr-3" aria-label={t("searchLabel")}><SearchIcon width={17} height={17} /></button></div>
      </form>
      {groups.map((g, i) => (
        <details key={g.key} open={i < 3 || g.options.some((o) => o.on)} className="group border-b border-line">
          <summary className="flex min-h-16 items-center justify-between font-serif text-title">{g.label}<ChevronIcon width={16} height={16} className="transition-transform duration-300 group-open:rotate-180" /></summary>
          <ul className="pb-4">{g.options.map((o) => <Option key={o.value} o={o} onToggle={(mark) => toggle(g.key, o.value, mark)} />)}</ul>
        </details>
      ))}
      <details open className="group"><summary className="flex min-h-16 items-center justify-between font-serif text-title">{f("price")}<ChevronIcon width={16} height={16} className="transition-transform duration-300 group-open:rotate-180" /></summary>
        <form key={`${min}-${max}`} className="grid grid-cols-2 gap-3 pb-6" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); go((p) => { for (const k of ["min", "max"]) { const v = String(d.get(k) ?? "").trim(); if (/^\d+$/.test(v)) p.set(k, v); else p.delete(k); } }); }}>
          {(["min", "max"] as const).map((k) => <label key={k} className="text-xs text-stone"><span className="mb-1 block">{t(k)} (€)</span><input name={k} type="number" min={0} step={1} inputMode="numeric" defaultValue={(k === "min" ? min : max) ?? ""} className={num} /></label>)}
          <button className="btn btn-outline col-span-2 min-h-11 py-2">{t("applyPrice")}</button>
        </form></details>
    </div>
  );
}
export function FilterSheet(p: PanelProps) {
  const [open, setOpen] = useState(false), t = useTranslations("shop"), { clear } = useFilters();
  return (
    <div>
      <button type="button" className="flex min-h-14 items-center gap-2.5 text-sm font-medium" aria-haspopup="dialog" onClick={() => setOpen(true)}><FilterIcon />{p.active ? t("filtersActive", { count: p.active }) : t("filters")}</button>
      <Sheet open={open} onClose={() => setOpen(false)} side="filter" label={t("filters")}>
        <div className="flex-1 overflow-y-auto overscroll-contain px-6 pt-4">{open && <Panel {...p} prefix="sheet" />}</div>
        <div className="grid grid-cols-[auto_1fr] gap-3 border-t border-line px-6 py-4"><button type="button" className="px-3 text-sm" onClick={clear}><span className="link">{t("clear")}</span></button><button type="button" className="btn" onClick={() => setOpen(false)}><span aria-live="polite">{t("apply", { count: p.total })}</span></button></div>
      </Sheet>
    </div>
  );
}
/** The six feelings, always one click away. */
export function MoodRow({ moods }: { moods: { value: string; label: string; on: boolean }[] }) {
  const { toggle, pending } = useFilters();
  return <ul className={`no-bar flex gap-6 overflow-x-auto transition-opacity ${pending ? "opacity-60" : ""}`}>{moods.map((m) => <li key={m.value} className="flex-none"><button type="button" aria-pressed={m.on} onClick={() => toggle("mood", m.value)} className="py-3 font-serif text-xl"><span className={m.on ? "link" : "link-quiet text-stone hover:text-ink"}>{m.label}</span></button></li>)}</ul>;
}
export function SortSelect({ value }: { value: string }) {
  const t = useTranslations("shop"), { go } = useFilters();
  return <label className="flex items-center gap-2 text-sm"><span className="text-stone max-xs:sr-only">{t("sort")}</span><span className="relative"><select value={value} onChange={(e) => go((p) => (e.target.value === "popular" ? p.delete("sort") : p.set("sort", e.target.value)))} className="min-h-14 max-w-44 appearance-none bg-transparent pr-6 font-medium lg:max-w-none">{SORTS.map((s) => <option key={s} value={s}>{t(s)}</option>)}</select><ChevronIcon width={16} height={16} className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2" /></span></label>;
}
export function ActiveFilters({ chips, q, min, max }: { chips: { key: string; value: string; label: string }[]; q: string; min: number | null; max: number | null }) {
  const t = useTranslations("shop"), { toggle, go, clear } = useFilters(), price = min !== null || max !== null;
  const Chip = ({ label, off }: { label: string; off: () => void }) => <button type="button" onClick={off} aria-label={t("remove", { name: label })} className="flex min-h-10 items-center gap-2 border border-line bg-white px-3 text-sm hover:border-ink">{label}<CloseIcon width={12} height={12} /></button>;
  return (
    <div className="flex flex-wrap items-center gap-2 pt-5">
      {q && Chip({ label: `“${q}”`, off: () => go((p) => p.delete("q")) })}
      {chips.map((c) => <span key={c.key + c.value}>{Chip({ label: c.label, off: () => toggle(c.key, c.value) })}</span>)}
      {price && Chip({ label: min !== null && max !== null ? `€ ${min} – ${max}` : min !== null ? `≥ € ${min}` : `≤ € ${max}`, off: () => go((p) => { p.delete("min"); p.delete("max"); }) })}
      <button type="button" className="min-h-10 px-2 text-sm" onClick={clear}><span className="link">{t("clear")}</span></button>
    </div>
  );
}
