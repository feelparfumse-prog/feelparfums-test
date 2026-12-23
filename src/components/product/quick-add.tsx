"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { cartActions, drawer } from "@/lib/store";
import { CheckIcon, PlusIcon } from "@/components/ui/icons";
export function QuickAdd({ variantId, volumeMl, name }: { variantId: string; volumeMl: number; name: string }) {
  const t = useTranslations("product"), [done, setDone] = useState(false), label = t("quickAdd", { ml: volumeMl });
  return (
    <button type="button" aria-label={`${name}: ${label}`} onClick={() => { cartActions.add(variantId); setDone(true); drawer.set(true); setTimeout(() => setDone(false), 1600); }}
      className="absolute right-0 bottom-0 flex size-12 items-center justify-center gap-2 bg-ivory text-sm transition-[transform,opacity,background-color,color] duration-500 ease-silk hover:bg-ink hover:text-ivory [@media(hover:hover)]:inset-x-0 [@media(hover:hover)]:w-full [@media(hover:hover)]:translate-y-full [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:focus-visible:translate-y-0">
      {done ? <CheckIcon width={18} height={18} /> : <PlusIcon width={18} height={18} />}<span className="hidden [@media(hover:hover)]:inline">{done ? t("added") : label}</span>
    </button>
  );
}
