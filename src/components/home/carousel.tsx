"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowIcon } from "@/components/ui/icons";
export function Carousel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null), bar = useRef<HTMLSpanElement>(null), t = useTranslations("common"), [edge, setEdge] = useState({ start: true, end: false });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const f = () => {
      const part = el.clientWidth / el.scrollWidth, at = el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth);
      if (bar.current) { bar.current.style.width = `${part * 100}%`; bar.current.style.left = `${at * (1 - part) * 100}%`; }
      setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    };
    f(); el.addEventListener("scroll", f, { passive: true }); const ro = new ResizeObserver(f); ro.observe(el);
    return () => { el.removeEventListener("scroll", f); ro.disconnect(); };
  }, []);
  const go = (d: 1 | -1) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.7, behavior: "smooth" });
  const pad = "scroll-px-5 px-5 md:scroll-px-10 md:px-10 xl:scroll-px-14 xl:px-14 min-[112rem]:scroll-px-[calc((100vw-112rem)/2+3.5rem)] min-[112rem]:px-[calc((100vw-112rem)/2+3.5rem)]";
  return (
    <section className="section overflow-hidden" aria-label={title}>
      <div className="wrap mb-12 flex items-end justify-between gap-6 lg:mb-16"><h2 className="lift max-w-3xl text-h2">{title}</h2><div className="flex-none pb-1">{action}</div></div>
      <ul ref={ref} className={`no-bar flex snap-x gap-3 overflow-x-auto md:gap-5 ${pad}`}>{children}</ul>
      <div className="wrap mt-12 flex items-center gap-8"><div aria-hidden="true" className="relative h-px flex-1 bg-line"><span ref={bar} className="absolute -top-px h-[3px] w-1/3 bg-ink" /></div><div className="hidden gap-1 lg:flex">{([-1, 1] as const).map((d) => <button key={d} type="button" className="icon-btn disabled:opacity-30" disabled={d < 0 ? edge.start : edge.end} onClick={() => go(d)} aria-label={d < 0 ? t("previous") : t("next")}><ArrowIcon left={d < 0} width={26} height={26} /></button>)}</div></div>
    </section>
  );
}
