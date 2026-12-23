"use client";
import { useTranslations } from "next-intl";
import { MAX_QTY } from "@/config/commerce";
import { MinusIcon, PlusIcon } from "./icons";
export function Quantity({ value, max = MAX_QTY, onChange, label, small }: { value: number; max?: number; onChange: (n: number) => void; label: string; small?: boolean }) {
  const t = useTranslations("product"), top = Math.min(max, MAX_QTY), b = `grid place-items-center disabled:text-[#a79c8c] ${small ? "size-10" : "h-[3.375rem] w-12"}`;
  return (
    <div role="group" aria-label={label} className="inline-flex items-center border border-[#a79c8c] bg-white">
      <button type="button" className={b} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={t("less")}><MinusIcon width={14} height={14} /></button>
      <output aria-live="polite" className="min-w-7 text-center text-sm tabular-nums">{value}</output>
      <button type="button" className={b} onClick={() => onChange(value + 1)} disabled={value >= top} aria-label={t("more")}><PlusIcon width={14} height={14} /></button>
    </div>
  );
}
