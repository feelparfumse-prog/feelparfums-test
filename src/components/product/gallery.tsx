"use client";
import { useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowIcon, CloseIcon, PlusIcon } from "@/components/ui/icons";

export function Gallery({ name, images }: { name: string; images: { src: string; alt: string }[] }) {
  const t = useTranslations("product"), c = useTranslations("common"), [i, setI] = useState(0), track = useRef<HTMLDivElement>(null), box = useRef<HTMLDialogElement>(null);
  const go = (n: number) => { const el = track.current, next = (n + images.length) % images.length; setI(next); el?.scrollTo({ left: next * el.clientWidth, behavior: "smooth" }); };
  // Follow the pointer so the magnified part is the part you point at.
  const aim = (e: PointerEvent<HTMLButtonElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--o", `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); };
  return (
    <section aria-label={t("gallery", { name })} className="relative lg:sticky lg:top-20 lg:self-start">
      <div className="relative">
        <div ref={track} className="no-bar flex snap-x snap-mandatory overflow-x-auto" onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {images.map((im, n) => (
            <button key={im.src} type="button" tabIndex={n === i ? 0 : -1} onPointerMove={aim} onClick={() => box.current?.showModal()} aria-label={`${t("zoom")}: ${im.alt}`} className="group relative aspect-[4/5] w-full flex-none cursor-zoom-in lg:aspect-auto lg:h-[max(38rem,calc(100svh-5rem))] snap-center overflow-hidden bg-beige focus-visible:-outline-offset-4">
              <Image src={im.src} alt={im.alt} fill sizes="(min-width: 64rem) 58vw, 100vw" quality={82} loading={n === 0 ? "eager" : "lazy"} fetchPriority={n === 0 ? "high" : undefined} style={{ transformOrigin: "var(--o, 50% 50%)" }} className="object-cover transition-[scale] duration-700 ease-silk [@media(hover:hover)]:group-hover:scale-[1.6]" />
            </button>
          ))}
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4 grid size-10 place-items-center bg-ivory lg:hidden"><PlusIcon width={16} height={16} /></span>
      </div>
      {images.length > 1 && <ul className="mt-2 flex gap-2 max-lg:px-5 md:max-lg:px-10 lg:absolute lg:bottom-16 lg:left-6 lg:mt-0 lg:flex-col">{images.map((im, n) => <li key={im.src}><button type="button" onClick={() => go(n)} aria-label={t("showImage", { n: n + 1 })} aria-current={n === i ? "true" : undefined} className="relative block aspect-[4/5] w-16 overflow-hidden bg-beige outline-1 -outline-offset-1 outline-ivory/70 transition-opacity duration-300 aria-[current=true]:after:absolute aria-[current=true]:after:inset-x-0 aria-[current=true]:after:bottom-0 aria-[current=true]:after:h-0.5 aria-[current=true]:after:bg-ink lg:w-16 [&:not([aria-current])]:opacity-65 [&:not([aria-current])]:hover:opacity-100"><Image src={im.src} alt="" fill sizes="5rem" className="object-cover" /></button></li>)}</ul>}
      <dialog ref={box} aria-label={t("gallery", { name })} className="lightbox fixed inset-0 h-dvh w-screen bg-beige" onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>
        <div className="relative h-full overflow-auto [touch-action:pinch-zoom_pan-x_pan-y]">{images[i] && <Image src={images[i].src} alt={images[i].alt} width={1200} height={1500} sizes="100vw" quality={82} className="mx-auto h-full w-full object-contain" />}</div>
        <button type="button" className="icon-btn absolute top-3 right-3 bg-ivory" aria-label={c("close")} onClick={() => box.current?.close()}><CloseIcon /></button>
        {images.length > 1 && <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2"><button type="button" className="icon-btn bg-ivory" aria-label={c("previous")} onClick={() => go(i - 1)}><ArrowIcon left /></button><button type="button" className="icon-btn bg-ivory" aria-label={c("next")} onClick={() => go(i + 1)}><ArrowIcon /></button></div>}
      </dialog>
    </section>
  );
}
