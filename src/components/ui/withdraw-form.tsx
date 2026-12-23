"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { z } from "zod";
import { withdraw } from "@/app/actions";
import { Field } from "./field";
/** Two steps by law: declare first, then a separate, clearly labelled confirmation. */
export function WithdrawForm() {
  const t = useTranslations("withdraw"), c = useTranslations("common"), locale = useLocale();
  const [v, setV] = useState({ name: "", order: "", email: "", items: "" }), [step, setStep] = useState<"form" | "review" | "done">("form"), [err, setErr] = useState<"error" | "errorServer" | null>(null), [busy, setBusy] = useState(false), [done, setDone] = useState<{ ref: string; at: string; mailed: boolean } | null>(null);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  const rows = [[t("name"), v.name], [t("order"), v.order], [t("email"), v.email], [t("items"), v.items || t("whole")]] as const;
  const list = <dl className="divide-y divide-line border-y border-line">{rows.map(([k, x]) => <div key={k} className="grid gap-1 py-3.5 sm:grid-cols-[16rem_1fr]"><dt className="text-sm text-stone">{k}</dt><dd className="break-words">{x}</dd></div>)}</dl>;
  async function confirm() { setBusy(true); setErr(null); try { const r = await withdraw({ ...v, locale }); if ("error" in r) { setErr(r.error); if (r.error === "error") setStep("form"); } else { setDone(r); setStep("done"); } } catch { setErr("errorServer"); } setBusy(false); }
  const alert = <p role="alert" className="text-sm text-wine empty:hidden">{err && t(err)}</p>;
  if (step === "done" && done) return <div role="status" className="max-w-2xl"><h2 className="text-h2">{t("doneTitle")}</h2><p className="mt-5">{t("done", { date: done.at, ref: done.ref })}</p>{done.mailed && <p className="mt-2">{t("mailed", { email: v.email })}</p>}<p className="mt-8 mb-4 font-serif text-title">{t("declare")}</p>{list}<button type="button" className="btn btn-outline no-print mt-8" onClick={() => window.print()}>{t("print")}</button></div>;
  if (step === "review") return <div className="max-w-2xl"><h2 className="text-h2">{t("reviewTitle")}</h2><p className="mt-5 mb-6">{t("declare")}</p>{list}<div className="mt-8 flex flex-wrap items-center gap-6"><button type="button" className="btn" disabled={busy} onClick={confirm}>{t("confirm")}</button><button type="button" className="link text-sm" onClick={() => setStep("form")}>{t("back")}</button></div><div className="mt-4">{alert}</div></div>;
  return (
    <form noValidate className="grid max-w-2xl gap-5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (!v.name.trim() || !v.order.trim() || !z.email().safeParse(v.email.trim()).success) { setErr("error"); return; } setErr(null); setStep("review"); }}>
      <Field id="w-name" label={t("name")} value={v.name} onChange={set("name")} autoComplete="name" maxLength={120} /><Field id="w-order" label={t("order")} value={v.order} onChange={set("order")} maxLength={30} />
      <Field id="w-email" type="email" label={t("email")} value={v.email} onChange={set("email")} autoComplete="email" className="sm:col-span-2" />
      <Field id="w-items" label={t("items")} hint={t("itemsHint")} optional={c("optional")} className="sm:col-span-2">{(a) => <textarea {...a} rows={3} value={v.items} onChange={set("items")} maxLength={1000} className="field" />}</Field>
      <div className="sm:col-span-2">{alert}</div><button className="btn justify-self-start">{t("next")}</button>
    </form>
  );
}
