"use client";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { countryName, money, moneyExact } from "@/lib/format";
import { cartActions, useCart } from "@/lib/store";
import type { Quote, QuoteLine } from "@/lib/types";
import { Quantity } from "@/components/ui/quantity";

export function FreeShippingBar({ quote }: { quote: Quote }) {
  const t = useTranslations("cart"), locale = useLocale(); if (quote.freeFromCents === null) return null;
  const pct = Math.min(100, (quote.subtotalCents / quote.freeFromCents) * 100);
  return <div><p className="text-sm">{quote.toFreeCents > 0 ? t("toFree", { amount: moneyExact(quote.toFreeCents, locale) }) : t("isFree")}</p><div className="mt-2.5 h-px bg-line" aria-hidden="true"><div className="h-[3px] -translate-y-px bg-champagne transition-[width] duration-700 ease-silk" style={{ width: `${pct}%` }} /></div></div>;
}

export function CartLineRow({ line, large, onNavigate }: { line: QuoteLine; large?: boolean; onNavigate?: () => void }) {
  const t = useTranslations("cart"), locale = useLocale(), name = `${line.name}, ${line.volumeMl} ml`;
  // The chosen quantity shows at once; the price follows when the server answers.
  const quantity = useCart().find((i) => i.variantId === line.variantId)?.quantity ?? line.quantity;
  return (
    <li className={`flex gap-4 py-5 ${large ? "lg:gap-8 lg:py-8" : ""}`}>
      <Link href={`/product/${line.slug}`} onClick={onNavigate} tabIndex={-1} aria-hidden="true" className={`relative aspect-[4/5] flex-none self-start overflow-hidden bg-beige ${large ? "w-24 lg:w-36" : "w-22"}`}><Image src={line.image} alt="" fill sizes="9rem" className="object-cover" /></Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-4"><div><p className="text-xs text-stone">{line.brand}</p><h3 className={large ? "text-title lg:text-[1.75rem]" : "text-xl"}><Link href={`/product/${line.slug}`} onClick={onNavigate}>{line.name}</Link></h3><p className="text-sm text-stone">{line.volumeMl} ml{line.quantity > 1 && <>, {t("each", { price: money(line.unitCents, locale) })}</>}</p></div><p className="text-sm tabular-nums">{moneyExact(line.lineCents, locale)}</p></div>
        <div className="mt-auto flex items-center justify-between pt-3"><Quantity small value={quantity} max={line.stock} onChange={(n) => cartActions.setQuantity(line.variantId, n)} label={t("qtyOf", { name })} /><button type="button" onClick={() => cartActions.remove(line.variantId)} aria-label={t("removeItem", { name })} className="py-2 text-xs text-stone hover:text-ink"><span className="link">{t("remove")}</span></button></div>
      </div>
    </li>
  );
}

export function TotalsTable({ quote, country, pending }: { quote: Quote; country?: string; pending?: boolean }) {
  const t = useTranslations("cart"), locale = useLocale(), row = "flex justify-between gap-4";
  return (
    <div aria-live="polite" aria-busy={pending} className={`transition-opacity duration-300 ${pending ? "opacity-50" : ""}`}>
      <dl className="space-y-2 text-sm tabular-nums">
        <div className={row}><dt>{t("subtotal")}</dt><dd>{moneyExact(quote.subtotalCents, locale)}</dd></div>
        <div className={row}><dt>{t("shipping")}</dt><dd>{quote.shippingCents ? moneyExact(quote.shippingCents, locale) : t("free")}</dd></div>
        <div className={`${row} items-baseline border-t border-line pt-4 text-base`}><dt className="font-medium">{t("total")}</dt><dd className="font-serif text-[1.75rem] leading-none lining-nums">{moneyExact(quote.totalCents, locale)}</dd></div>
        <div className={`${row} text-stone`}><dt>{t("vat", { rate: new Intl.NumberFormat(locale).format(quote.vatRate) })}</dt><dd>{moneyExact(quote.vatCents, locale)}</dd></div>
      </dl>
      {country && <p className="mt-3 text-xs text-stone">{t("estimate", { country: countryName(country, locale) })}</p>}
    </div>
  );
}
export function CartNotice({ note, error, retry }: { note: "removed" | "adjusted" | null; error: boolean; retry: () => void }) {
  const t = useTranslations("cart");
  return <div role="status">{error ? <p className="border-l-2 border-wine bg-white px-4 py-3 text-sm">{t("error")} <button type="button" onClick={retry} className="underline underline-offset-4">{t("retry")}</button></p> : note && <p className="border-l-2 border-champagne bg-white px-4 py-3 text-sm">{t(note === "removed" ? "removedNote" : "adjustedNote")}</p>}</div>;
}
export const CartSkeleton = ({ rows = 2 }: { rows?: number }) => <div aria-hidden="true" className="space-y-5 py-5">{Array.from({ length: rows }, (_, i) => <div key={i} className="flex gap-4"><div className="shimmer aspect-[4/5] w-22" /><div className="flex-1 space-y-3 pt-1"><div className="shimmer h-3 w-1/3" /><div className="shimmer h-5 w-2/3" /><div className="shimmer h-3 w-1/4" /></div></div>)}</div>;
