import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { money } from "@/lib/format";
import type { CardProduct } from "@/lib/types";
import { QuickAdd } from "./quick-add";
import { WishButton } from "./wish-button";

/** The photograph does the selling; everything else is a caption. `large` fills the height of its grid cell. */
export function ProductCard({ p, sizes = "(min-width: 80rem) 30vw, (min-width: 48rem) 33vw, 50vw", large, eager }: { p: CardProduct; sizes?: string; large?: boolean; eager?: boolean }) {
  const t = useTranslations("product"), locale = useLocale(), off = p.compareAtCents ? Math.round((1 - p.fromCents / p.compareAtCents) * 100) : 0;
  const status = p.soldOut ? t("soldOut") : off ? `−${off}%` : p.isNew ? t("new") : null;
  return (
    <article className="group relative flex h-full flex-col">
      <div className={`relative overflow-hidden bg-beige ${large ? "aspect-[4/5] lg:aspect-auto lg:min-h-0 lg:flex-1" : "aspect-[4/5]"}`}>
        <Link href={`/product/${p.slug}`} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
          <Image src={p.image} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} className={`object-cover transition-[scale,opacity] duration-[1.1s] ease-silk [@media(hover:hover)]:group-hover:scale-[1.05] ${p.soldOut ? "opacity-60" : ""}`} />
          {p.hoverImage && <Image src={p.hoverImage} alt="" fill sizes={sizes} className="scale-[1.08] object-cover opacity-0 transition-[scale,opacity] duration-[1.1s] ease-silk [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:opacity-100" />}
        </Link>
        {status && <span className={`absolute top-2.5 left-2.5 px-2.5 py-1 text-xs lg:top-3 lg:left-3 ${off && !p.soldOut ? "bg-ink text-ivory" : "bg-ivory text-ink"}`}>{status}</span>}
        {p.quick && <QuickAdd {...p.quick} name={p.name} />}
      </div>
      <div className="absolute top-2 right-2 lg:top-2.5 lg:right-2.5"><WishButton id={p.id} name={p.name} /></div>
      <div className="grid grid-cols-1 gap-x-4 pt-4 lg:grid-cols-[1fr_auto] lg:pt-5">
        <h3 className={large ? "text-h3" : "text-[1.375rem] leading-[1.1] lg:text-[1.75rem]"}><Link href={`/product/${p.slug}`} className="after:absolute after:inset-0 after:-z-10">{p.name}</Link></h3>
        <p className="mt-1.5 text-[0.8125rem] leading-snug text-stone lg:col-start-1">{p.brand}<br />{p.type}</p>
        <p className="mt-1.5 text-sm tabular-nums lg:col-start-2 lg:row-start-1 lg:mt-1.5 lg:text-right">{p.multiple ? t("from", { price: money(p.fromCents, locale) }) : money(p.fromCents, locale)}{p.compareAtCents && <s className="ml-2 text-stone"><span className="sr-only">{t("was")}: </span>{money(p.compareAtCents, locale)}</s>}</p>
      </div>
    </article>
  );
}
