"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowIcon } from "@/components/ui/icons";
export function Carousel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null), t = useTranslations("common"), [edge, setEdge] = useState({ start: true, end: false });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const f = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    f(); el.addEventListener("scroll", f, { passive: true }); const ro = new ResizeObserver(f); ro.observe(el);
    return () => { el.removeEventListener("scroll", f); ro.disconnect(); };
  }, []);
  const go = (d: 1 | -1) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <section className="section overflow-hidden" aria-label={title}>
      <div className="wrap mb-10 flex items-end justify-between gap-6"><h2 className="text-h2">{title}</h2><div className="flex flex-none items-center gap-6">{action}<div className="hidden gap-2 lg:flex">{([-1, 1] as const).map((d) => <button key={d} type="button" className="icon-btn border border-line disabled:opacity-35" disabled={d < 0 ? edge.start : edge.end} onClick={() => go(d)} aria-label={d < 0 ? t("previous") : t("next")}><ArrowIcon left={d < 0} /></button>)}</div></div></div>
      <ul ref={ref} className="no-bar flex snap-x gap-4 overflow-x-auto scroll-px-5 px-5 md:scroll-px-10 md:px-10 lg:gap-6 xl:scroll-px-16 xl:px-16 2xl:scroll-px-[max(4rem,calc((100vw-100rem)/2+4rem))] 2xl:px-[max(4rem,calc((100vw-100rem)/2+4rem))]">{children}</ul>
    </section>
  );
}
