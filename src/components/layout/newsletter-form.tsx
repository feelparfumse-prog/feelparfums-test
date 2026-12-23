"use client";
import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { subscribe } from "@/app/actions";
import { Link } from "@/i18n/navigation";
import { ArrowIcon, CheckIcon } from "@/components/ui/icons";

export function NewsletterForm({ id, dark }: { id: string; dark?: boolean }) {
  const t = useTranslations("newsletter"), locale = useLocale(), [state, action, pending] = useActionState(subscribe, null);
  const err = state?.error as "error" | "errorEmail" | "errorConsent" | undefined;
  if (state?.ok) return <p role="status" className="flex items-center gap-3 py-3 font-serif text-title"><CheckIcon />{t("done")}</p>;
  return (
    <form action={action} noValidate>
      <input type="hidden" name="locale" value={locale} />
      <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label htmlFor={`${id}-email`} className="text-sm">{t("email")}</label>
      <div className="flex items-end border-b border-current">
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" required aria-invalid={err === "errorEmail" || undefined} aria-describedby={err ? `${id}-error` : undefined} className="h-13 w-full min-w-0 bg-transparent text-lg focus:outline-none" />
        {dark ? <button className="icon-btn" disabled={pending} aria-label={t("submit")}><ArrowIcon /></button> : <button className="h-13 flex-none pl-4 text-sm font-medium" disabled={pending}><span className="link">{t("submit")}</span></button>}
      </div>
      <label className="mt-5 flex gap-3 text-xs"><input type="checkbox" name="consent" className="tick" aria-describedby={err ? `${id}-error` : undefined} /><span>{t("consent")} <Link href="/privacy" className="underline underline-offset-4">{t("privacy")}</Link></span></label>
      <p id={`${id}-error`} role="alert" className={`mt-3 text-sm ${dark ? "text-[#f0b8a8]" : "text-wine"}`}>{err && t(err)}</p>
    </form>
  );
}
