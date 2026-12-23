"use client";
import { useTranslations } from "next-intl";
import { toggleWish, useHydrated, useWishlist } from "@/lib/store";
import { HeartIcon } from "@/components/ui/icons";
export function WishButton({ id, name, labelled }: { id: string; name: string; labelled?: boolean }) {
  const t = useTranslations("product"), ready = useHydrated(), on = useWishlist().includes(id) && ready;
  const label = on ? t("wishRemove", { name }) : t("wishAdd", { name });
  return labelled
    ? <button type="button" aria-pressed={on} onClick={() => toggleWish(id)} className="btn btn-outline w-full"><HeartIcon filled={on} width={18} height={18} />{on ? t("wished") : t("wish")}</button>
    : <button type="button" aria-pressed={on} aria-label={label} onClick={() => toggleWish(id)} className="icon-btn text-ink"><HeartIcon filled={on} /></button>;
}
