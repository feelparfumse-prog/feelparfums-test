"use client";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("errors"); useEffect(() => console.error(error), [error]);
  return <main className="wrap flex min-h-[70vh] flex-col justify-center py-24"><h1 className="text-h2">{t("title")}</h1><p className="mt-5 text-stone">{t("text")}</p><button type="button" className="btn mt-9 self-start" onClick={reset}>{t("retry")}</button></main>;
}
