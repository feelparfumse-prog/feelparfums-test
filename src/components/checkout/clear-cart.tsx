"use client";
import { useEffect } from "react";
import { cartActions } from "@/lib/store";
/** Empties the bag once per order, so revisiting an old order never wipes a new bag. */
export function ClearCart() {
  useEffect(() => { const k = `feel.done.${location.pathname.split("/").pop()}`; try { if (localStorage.getItem(k)) return; localStorage.setItem(k, "1"); } catch { /* storage blocked */ } cartActions.clear(); }, []);
  return null;
}
