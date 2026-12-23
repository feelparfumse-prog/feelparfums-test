"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useHydrated } from "@/lib/store";
import { useQuote } from "@/lib/use-quote";
import { ProductCard } from "@/components/product/product-card";
import { CartLineRow, CartNotice, CartSkeleton, FreeShippingBar, TotalsTable } from "./parts";

export function CartPage() {
  const t = useTranslations("cart"), ready = useHydrated(), { quote, error, pending, empty, note, retry } = useQuote(true);
  if (!ready) return <CartSkeleton rows={3} />;
  if (empty) return <div className="border-t border-line py-20 lg:py-28"><p className="display font-serif text-h2">{t("empty")}</p><p className="mt-4 text-stone">{t("emptyText")}</p><Link href="/collections/best-sellers" className="btn mt-8">{t("emptyCta")}</Link></div>;
  return (
    <>
      <div className="grid gap-12 lg:grid-cols-[1fr_27rem] lg:gap-20 xl:gap-28">
        <div><CartNotice note={note} error={error} retry={retry} />{quote ? <ul className="divide-y divide-line border-y border-line">{quote.lines.map((l) => <CartLineRow key={l.variantId} line={l} large />)}</ul> : !error && <CartSkeleton rows={3} />}<Link href="/shop" className="link mt-6 inline-block text-sm">{t("continue")}</Link></div>
        {quote && <aside className="lg:sticky lg:top-28 lg:self-start"><div className="bg-beige p-6 lg:p-9"><FreeShippingBar quote={quote} /><div className="mt-7"><TotalsTable quote={quote} country="BE" pending={pending} /></div><Link href="/checkout" className="btn mt-7 w-full">{t("checkout")}</Link></div></aside>}
      </div>
      {!!quote?.suggestions.length && <section className="mt-28 lg:mt-40"><h2 className="mb-10 text-h2">{t("suggest")}</h2><div className="grid grid-cols-2 gap-x-3 gap-y-11 md:gap-x-5 lg:grid-cols-3">{quote.suggestions.map((s, i) => <div key={s.id} className={i === 2 ? "max-lg:hidden" : ""}><ProductCard p={s} /></div>)}</div></section>}
    </>
  );
}
