"use client";
import { useSyncExternalStore } from "react";
import { MAX_QTY } from "@/config/commerce";

/** Tiny localStorage-backed store, synced between tabs. */
function persisted<T>(key: string, empty: T, valid: (v: unknown) => v is T) {
  let value: T | undefined; const subs = new Set<() => void>();
  const read = (): T => { try { const v = JSON.parse(localStorage.getItem(key) ?? "null"); return valid(v) ? v : empty; } catch { return empty; } };
  const emit = () => subs.forEach((f) => f());
  if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === key || e.key === null) { value = read(); emit(); } });
  const get = () => (value ??= read());
  return {
    get, set(next: T) { value = next; try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* private mode: keep it in memory */ } emit(); },
    use: () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, get, () => empty),
  };
}
export type CartItem = { variantId: string; quantity: number };
const cart = persisted<CartItem[]>("feel.cart", [], (v): v is CartItem[] => Array.isArray(v) && v.every((x) => typeof x?.variantId === "string" && Number.isInteger(x?.quantity)));
const wishlist = persisted<string[]>("feel.wishlist", [], (v): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string"));

export const useCart = cart.use;
export const useWishlist = wishlist.use;
export const cartActions = {
  add(variantId: string, quantity = 1) {
    const now = cart.get(), hit = now.find((i) => i.variantId === variantId);
    cart.set(hit ? now.map((i) => (i === hit ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i)) : [...now, { variantId, quantity }]);
  },
  setQuantity(variantId: string, quantity: number) { cart.set(quantity < 1 ? cart.get().filter((i) => i.variantId !== variantId) : cart.get().map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i))); },
  remove(variantId: string) { cart.set(cart.get().filter((i) => i.variantId !== variantId)); },
  replace(items: CartItem[]) { cart.set(items); },
  clear() { cart.set([]); },
};
export const toggleWish = (id: string) => wishlist.set(wishlist.get().includes(id) ? wishlist.get().filter((x) => x !== id) : [...wishlist.get(), id]);

/** Opens and closes the cart drawer from anywhere. */
let open = false; const subs = new Set<() => void>();
export const drawer = { set(v: boolean) { open = v; subs.forEach((f) => f()); } };
export const useDrawer = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => open, () => false);

/** True after hydration, so stored values never cause a mismatch. */
export const useHydrated = () => useSyncExternalStore(() => () => {}, () => true, () => false);
