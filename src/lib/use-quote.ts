"use client";
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { cartActions, useCart, type CartItem } from "./store";
import type { Quote } from "./types";

/** Asks the server for current prices, stock and totals whenever the cart or destination changes. */
export function useQuote(active: boolean, country = "BE", method: string | null = null) {
  const cart = useCart(), locale = useLocale(), [state, setState] = useState<{ key: string; quote: Quote | null; error: boolean }>({ key: "", quote: null, error: false });
  const [attempt, setAttempt] = useState(0), [note, setNote] = useState<"removed" | "adjusted" | null>(null);
  const key = JSON.stringify([cart, country, method, locale, attempt]);
  useEffect(() => {
    if (!active || !cart.length) return;
    const ctl = new AbortController();
    fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines: cart, country, method, locale }), signal: ctl.signal })
      .then(async (r) => { if (!r.ok) throw new Error(String(r.status)); return (await r.json()) as Quote; })
      .then((quote) => {
        setState({ key, quote, error: false });
        if (quote.removed.length || quote.adjusted.length) { setNote(quote.removed.length ? "removed" : "adjusted"); cartActions.replace(quote.lines.map<CartItem>((l) => ({ variantId: l.variantId, quantity: l.quantity }))); }
      }).catch((e: Error) => { if (e.name !== "AbortError") setState((s) => ({ ...s, key, error: true })); });
    return () => ctl.abort();
  }, [active, key, cart, country, method, locale]);
  return { quote: cart.length ? state.quote : null, error: state.error, pending: cart.length > 0 && state.key !== key, empty: !cart.length, note, retry: () => setAttempt((n) => n + 1) };
}
