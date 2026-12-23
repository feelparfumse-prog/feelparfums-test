"use client";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { money } from "@/lib/format";
import { cartActions, drawer, useDrawer } from "@/lib/store";
import { useQuote } from "@/lib/use-quote";
import { Sheet } from "@/components/ui/sheet";
import { PlusIcon } from "@/components/ui/icons";
import { CartLineRow, CartNotice, CartSkeleton, FreeShippingBar, TotalsTable } from "./parts";

export function CartDrawer() {
  const open = useDrawer(), t = useTranslations("cart"), p = useTranslations("product"), locale = useLocale(), { quote, error, pending, empty, note, retry } = useQuote(open), close = () => drawer.set(false);
  return (
    <Sheet open={open} onClose={close} label={t("title")} className="sm:!w-[33rem]">
      {empty ? (
        <div className="flex flex-1 flex-col justify-center px-6 pb-20 text-center"><p className="display font-serif text-h2">{t("empty")}</p><p className="mx-auto mt-3 max-w-xs text-stone">{t("emptyText")}</p><Link href="/collections/best-sellers" onClick={close} className="btn mt-8 self-center">{t("emptyCta")}</Link></div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto overscroll-contain px-6">
            <div className="space-y-4 pt-5">{quote && <FreeShippingBar quote={quote} />}<CartNotice note={note} error={error} retry={retry} /></div>
            {quote ? <ul className="divide-y divide-line">{quote.lines.map((l) => <CartLineRow key={l.variantId} line={l} onNavigate={close} />)}</ul> : !error && <CartSkeleton />}
            {!!quote?.suggestions.length && (
              <section className="-mx-6 border-t border-line bg-beige/60 px-6 py-6"><h3 className="mb-4 text-title">{t("suggest")}</h3><ul className="space-y-3">{quote.suggestions.slice(0, 2).map((s) => (
                <li key={s.id} className="flex items-center gap-4"><Link href={`/product/${s.slug}`} onClick={close} className="flex min-w-0 flex-1 items-center gap-4"><span className="relative block aspect-[4/5] w-14 flex-none bg-beige"><Image src={s.image} alt="" fill sizes="3.5rem" className="object-cover" /></span><span><span className="block font-serif text-lg leading-tight">{s.name}</span><span className="text-xs text-stone">{p("from", { price: money(s.fromCents, locale) })}</span></span></Link>
                  {s.quick && <button type="button" className="icon-btn border border-line" aria-label={`${s.name}: ${p("quickAdd", { ml: s.quick.volumeMl })}`} onClick={() => cartActions.add(s.quick!.variantId)}><PlusIcon width={16} height={16} /></button>}</li>))}</ul></section>
            )}
          </div>
          {quote && <div className="border-t border-line bg-ivory px-6 pt-5 pb-6"><TotalsTable quote={quote} pending={pending} /><div className="mt-5 grid gap-1"><Link href="/checkout" onClick={close} className="btn">{t("checkout")}</Link><Link href="/cart" onClick={close} className="grid min-h-11 place-items-center text-sm"><span className="link">{t("view")}</span></Link></div></div>}
        </>
      )}
    </Sheet>
  );
}
