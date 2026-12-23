"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { money, moneyExact } from "@/lib/format";
import { cartActions, drawer } from "@/lib/store";
import { Quantity } from "@/components/ui/quantity";
import { WishButton } from "./wish-button";
type V = { id: string; volumeMl: number; priceCents: number; compareAtCents: number | null; stock: number };
export function BuyBox({ productId, name, variants }: { productId: string; name: string; variants: V[] }) {
  const t = useTranslations("product"), locale = useLocale();
  const [id, setId] = useState((variants.find((v) => v.stock > 0) ?? variants[0]!).id), [qty, setQty] = useState(1), v = variants.find((x) => x.id === id)!;
  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-x-4 font-serif text-[2.75rem] leading-none font-light lining-nums" aria-live="polite">{money(v.priceCents, locale)}{v.compareAtCents && <s className="text-title text-stone">{money(v.compareAtCents, locale)}</s>}</p>
      {v.compareAtCents && <p className="mt-2 text-xs text-stone">{t("was")}: {money(v.compareAtCents, locale)}</p>}
      <p className="mt-2 text-xs text-stone">{t("perLitre", { price: moneyExact(Math.round((v.priceCents / v.volumeMl) * 100), locale) })}. {t("vat")} <Link href="/shipping" className="underline underline-offset-4">{t("vatLink")}</Link>.</p>
      <fieldset className="mt-8"><legend className="mb-3 text-sm font-medium">{t("size")}</legend>
        <div className="flex flex-wrap gap-2.5">{variants.map((x) => <label key={x.id} className={`relative grid min-h-13 min-w-24 place-items-center border px-6 text-sm transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 ${x.id === id ? "border-ink bg-ink text-ivory" : "border-[#a79c8c] bg-white hover:border-ink"} ${x.stock < 1 ? "[&>span]:line-through" : ""}`}><input type="radio" name="size" value={x.id} checked={x.id === id} onChange={() => { setId(x.id); setQty(1); }} className="absolute inset-0 cursor-pointer opacity-0" /><span>{x.volumeMl} ml</span></label>)}</div>
      </fieldset>
      <p className="mt-5 flex items-center gap-2.5 text-sm" role="status"><span aria-hidden="true" className={`size-2 rounded-full ${v.stock > 5 ? "bg-moss" : v.stock > 0 ? "bg-champagne" : "bg-wine"}`} />{v.stock > 5 ? t("inStock") : v.stock > 0 ? t("low", { count: v.stock }) : t("out")}</p>
      <div className="mt-7 grid gap-2">
        <div className="flex gap-2">{v.stock > 0 && <Quantity value={qty} max={v.stock} onChange={setQty} label={t("quantity")} />}<button type="button" className="btn flex-1 px-4" disabled={v.stock < 1} onClick={() => { cartActions.add(v.id, qty); drawer.set(true); }}>{v.stock > 0 ? t("add") : t("soldOut")}</button></div>
        <WishButton id={productId} name={name} labelled />
      </div>
    </div>
  );
}
