"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { cartActions, drawer } from "@/lib/store";
import { CheckIcon, PlusIcon } from "@/components/ui/icons";
/** `bar` slides over a product photo; `button` stands on its own beside a featured product. */
export function QuickAdd({ variantId, volumeMl, name, look = "bar" }: { variantId: string; volumeMl: number; name: string; look?: "bar" | "button" }) {
  const t = useTranslations("product"), [done, setDone] = useState(false), label = t("quickAdd", { ml: volumeMl });
  const add = () => { cartActions.add(variantId); setDone(true); drawer.set(true); setTimeout(() => setDone(false), 1600); };
  if (look === "button") return <button type="button" className="btn" aria-label={`${name}: ${label}`} onClick={add}>{done ? t("added") : label}</button>;
  return (
    <button type="button" aria-label={`${name}: ${label}`} onClick={add}
      className="absolute right-2.5 bottom-2.5 flex size-11 items-center justify-center gap-2.5 bg-ivory text-[0.8125rem] font-medium transition-[transform,opacity,background-color,color] duration-500 ease-silk hover:bg-ink hover:text-ivory [@media(hover:hover)]:inset-x-3 [@media(hover:hover)]:bottom-3 [@media(hover:hover)]:h-12 [@media(hover:hover)]:w-auto [@media(hover:hover)]:translate-y-[calc(100%+1rem)] [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:focus-visible:translate-y-0">
      {done ? <CheckIcon width={17} height={17} /> : <PlusIcon width={17} height={17} />}<span className="hidden [@media(hover:hover)]:inline">{done ? t("added") : label}</span>
    </button>
  );
}
