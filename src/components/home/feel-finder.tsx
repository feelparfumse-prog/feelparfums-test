"use client";
import { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
type Mood = { id: string; name: string; line: string; cta: string; image: string };
/** The brand idea made usable: choose an emotion first, a bottle second. */
export function FeelFinder({ title, text, moods }: { title: string; text: string; moods: Mood[] }) {
  const [on, setOn] = useState(moods[0]!.id), now = moods.find((m) => m.id === on)!;
  return (
    <section className="wrap section" aria-labelledby="feel">
      <div className="grid gap-x-6 gap-y-8 lg:grid-cols-12">
        <div className="lg:col-span-4 lg:flex lg:flex-col"><h2 id="feel" className="text-h2">{title}</h2><p className="mt-5 max-w-sm text-stone">{text}</p></div>
        <ul className="flex flex-wrap gap-x-5 lg:order-3 lg:col-span-5 lg:col-start-8 lg:flex-col lg:self-center">
          {moods.map((m) => (
            <li key={m.id}><button type="button" aria-pressed={m.id === on} onClick={() => setOn(m.id)} onMouseEnter={() => setOn(m.id)} onFocus={() => setOn(m.id)}
              className={`py-1.5 text-left font-serif text-[2.125rem] leading-none transition-[color,padding] duration-500 ease-silk lg:py-1 lg:text-[clamp(3.5rem,6vw,6.25rem)] lg:leading-[0.95] ${m.id === on ? "text-ink lg:pl-8" : "text-[#8c795d]"}`}>{m.name}</button></li>
          ))}
        </ul>
        <Link href={`/shop?mood=${now.id}`} className="group block lg:order-2 lg:col-span-3 lg:col-start-5 lg:row-start-1">
          <span className="relative block aspect-[4/5] overflow-hidden bg-beige">{moods.map((m) => <Image key={m.id} src={m.image} alt="" fill sizes="(min-width: 64rem) 25vw, 100vw" className={`object-cover transition-[opacity,scale] duration-1000 ease-silk ${m.id === on ? "scale-100 opacity-100" : "scale-105 opacity-0"}`} />)}</span>
          <span className="mt-4 block min-h-14" aria-live="polite">{now.line}</span><span className="link mt-2 inline-block text-sm font-medium">{now.cta}</span>
        </Link>
      </div>
    </section>
  );
}
