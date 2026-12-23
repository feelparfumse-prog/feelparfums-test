"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useHydrated, useWishlist } from "@/lib/store";
import type { CardProduct } from "@/lib/types";
import { ProductCard } from "./product-card";
export function WishlistView() {
  const t = useTranslations("wishlist"), locale = useLocale(), ids = useWishlist(), ready = useHydrated(), [items, setItems] = useState<CardProduct[] | null>(null), [failed, setFailed] = useState(false), key = ids.join(",");
  useEffect(() => { if (!key) return; const c = new AbortController(); fetch(`/api/products?locale=${locale}&ids=${encodeURIComponent(key)}`, { signal: c.signal }).then((r) => (r.ok ? r.json() : Promise.reject(new Error("load")))).then(setItems).catch((e: Error) => { if (e.name !== "AbortError") setFailed(true); }); return () => c.abort(); }, [key, locale]);
  if (ready && !ids.length) return <div className="border-t border-line py-16"><p className="display font-serif text-h2">{t("empty")}</p><p className="mt-4 text-stone">{t("emptyText")}</p><Link href="/shop" className="btn mt-8">{t("cta")}</Link></div>;
  if (failed && !items) return <p role="alert" className="text-wine">{t("error")}</p>;
  if (!items) return <div aria-hidden="true" className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">{[0, 1, 2, 3].map((i) => <div key={i} className="shimmer aspect-[4/5]" />)}</div>;
  return <ul className="grid grid-cols-2 gap-x-3 gap-y-11 md:gap-x-5 lg:grid-cols-4 lg:gap-y-20">{items.filter((p) => ids.includes(p.id)).map((p) => <li key={p.id}><ProductCard p={p} /></li>)}</ul>;
}
