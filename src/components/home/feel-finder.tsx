"use client";
import { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
type Mood = { id: string; name: string; line: string; cta: string; image: string; dark: boolean; colour: string };
/** The brand idea made visible: choose a feeling and the whole room changes light. */
export function FeelFinder({ title, text, moods }: { title: string; text: string; moods: Mood[] }) {
  const [on, setOn] = useState(moods[0]!.id), now = moods.find((m) => m.id === on)!;
  return (
    <section aria-labelledby="feel" style={{ backgroundColor: now.colour }} className={`relative isolate overflow-hidden transition-colors duration-1000 ease-silk ${now.dark ? "on-dark text-ivory" : "text-ink"}`}>
      <div className="wrap flex flex-col pt-14 pb-12 lg:min-h-[max(44rem,calc(100svh-5rem))] lg:justify-between lg:gap-10 lg:pt-20 lg:pb-16">
        <div><h2 id="feel" className="max-w-xl text-[clamp(2.5rem,1.6rem+2vw,3.5rem)] leading-none font-light">{title}</h2><p className="mt-4 max-w-sm text-sm lg:mt-5 lg:text-base">{text}</p></div>
        {/* A band between title and words on phones; the whole room on larger screens. */}
        <div aria-hidden="true" className="relative -mx-5 my-7 aspect-[6/5] md:-mx-10 md:aspect-[2/1] overflow-hidden lg:absolute lg:inset-0 lg:-z-10 lg:m-0 lg:aspect-auto">
          {moods.map((m) => <div key={m.id} className={`absolute inset-0 transition-opacity duration-[1.4s] ease-silk ${m.id === on ? "opacity-100" : "opacity-0"}`}><Image src={m.image} alt="" fill sizes="(max-width: 64rem) 160vw, 100vw" className={`object-cover object-[82%_50%] transition-[scale] duration-[3s] ease-silk lg:object-[70%_50%] ${m.id === on ? "scale-100" : "scale-[1.06]"}`} />
            <div className="absolute inset-0 hidden lg:block" style={{ background: `linear-gradient(90deg, ${m.colour}d9, ${m.colour}40 48%, transparent 70%)` }} /></div>)}
        </div>
        <div className="grid gap-7 lg:grid-cols-[47%_1fr] lg:items-end lg:gap-8">
          <ul className="display font-serif">
            {moods.map((m) => <li key={m.id}><button type="button" aria-pressed={m.id === on} onClick={() => setOn(m.id)} onMouseEnter={() => setOn(m.id)} onFocus={() => setOn(m.id)}
              className={`block text-left text-[3.125rem] leading-[1.02] transition-[opacity,translate] duration-700 ease-silk lg:text-[min(7.4vw,10.5svh)] lg:leading-[0.93] ${m.id === on ? "translate-x-[0.3em]" : "opacity-65 hover:opacity-100"}`}>{m.name}</button></li>)}
          </ul>
          <div className="lg:w-56 lg:self-start lg:pt-2 xl:w-64"><p key={now.id} aria-live="polite" className="fade min-h-14 max-w-72 font-serif text-xl leading-snug lg:min-h-22 lg:text-title">{now.line}</p><Link href={`/shop?mood=${now.id}`} className={`btn mt-4 max-md:w-full ${now.dark ? "btn-light" : ""}`}>{now.cta}</Link></div>
        </div>
      </div>
    </section>
  );
}
