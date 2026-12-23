import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { money } from "@/lib/format";
import type { CardProduct } from "@/lib/types";
import { QuickAdd } from "./quick-add";
import { WishButton } from "./wish-button";

export function ProductCard({ p, sizes = "(min-width: 80rem) 22rem, (min-width: 48rem) 33vw, 50vw", large, eager }: { p: CardProduct; sizes?: string; large?: boolean; eager?: boolean }) {
  const t = useTranslations("product"), locale = useLocale();
  return (
    <article className="luxury-product-card group relative flex h-full flex-col">
      <div className={`relative overflow-hidden bg-beige ${large ? "aspect-[4/5] lg:aspect-auto lg:min-h-0 lg:flex-1" : "aspect-[4/5]"}`}>
        <Link href={`/product/${p.slug}`} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
          <Image src={p.image} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="luxury-product-image object-cover" />
          {p.hoverImage && <Image src={p.hoverImage} alt="" fill sizes={sizes} className="object-cover opacity-0 transition-opacity duration-700 ease-silk [@media(hover:hover)]:group-hover:opacity-100" />}
        </Link>
        {(p.isNew || p.soldOut || p.compareAtCents) && <span className="absolute top-0 left-0 bg-ivory px-3 py-2 text-xs">{p.soldOut ? t("soldOut") : p.compareAtCents ? `−${Math.round((1 - p.fromCents / p.compareAtCents) * 100)}%` : t("new")}</span>}
        {p.quick && <QuickAdd {...p.quick} name={p.name} />}
      </div>
      <div className="absolute top-0 right-0"><WishButton id={p.id} name={p.name} /></div>
      <div className="pt-4">
        <p className="text-xs text-stone">{p.brand}</p>
        <h3 className={`mt-0.5 ${large ? "text-h3" : "text-[1.375rem] leading-tight lg:text-title"}`}><Link href={`/product/${p.slug}`} className="after:absolute after:inset-0 after:-z-10">{p.name}</Link></h3>
        <p className="mt-1 text-sm text-stone">{p.type}</p>
        <p className="mt-1.5 text-sm">{p.multiple ? t("from", { price: money(p.fromCents, locale) }) : money(p.fromCents, locale)}{p.compareAtCents && <s className="ml-2 text-stone"><span className="sr-only">{t("was")}: </span>{money(p.compareAtCents, locale)}</s>}</p>
      </div>
    </article>
  );
}
