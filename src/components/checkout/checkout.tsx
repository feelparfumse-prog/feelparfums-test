"use client";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { EU_COUNTRIES } from "@/config/commerce";
import { Link } from "@/i18n/navigation";
import { countryName, moneyExact } from "@/lib/format";
import { useCart, useHydrated } from "@/lib/store";
import { useQuote } from "@/lib/use-quote";
import { addressSchema, fieldErrors, type AddressInput } from "@/lib/validation";
import { CartNotice, CartSkeleton, TotalsTable } from "@/components/cart/parts";
import { Field } from "@/components/ui/field";
import { ChevronIcon } from "@/components/ui/icons";

type Key = keyof AddressInput; type ErrKey = "required" | "email" | "phone" | "postalBE" | "postal" | "terms";
const FIRST = ["BE", "NL", "LU", "FR", "DE"] as const;

export function Checkout({ title, provider, returnDays, methods, initial }: { title: string; provider: { name: string; test: boolean } | null; returnDays: number; methods: readonly string[]; initial: { name: string; email: string } }) {
  const t = useTranslations("checkout"), c = useTranslations("cart"), common = useTranslations("common"), locale = useLocale(), ready = useHydrated(), cart = useCart();
  const form = useRef<HTMLFormElement>(null), summary = useRef<HTMLDivElement>(null);
  const checkoutId = useRef<string>(undefined);
  const [country, setCountry] = useState("BE"), [method, setMethod] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<Key, ErrKey>>>({}), [problem, setProblem] = useState<"changed" | "payment" | "server" | "rate" | null>(null), [busy, setBusy] = useState(false);
  const { quote, error, pending, empty, note, retry } = useQuote(true, country, method);
  const countries = [...FIRST, ...EU_COUNTRIES.filter((x) => !(FIRST as readonly string[]).includes(x)).sort((a, b) => countryName(a, locale).localeCompare(countryName(b, locale), locale))];

  const read = () => { const d = new FormData(form.current!); return { ...Object.fromEntries(d), terms: d.get("terms") === "on" }; };
  const check = (key: Key) => { // re-check a field once the visitor leaves it
    const r = addressSchema.safeParse(read()), all = r.success ? {} : fieldErrors(r.error);
    setErrors((e) => ({ ...e, [key]: all[key] as ErrKey | undefined }));
  };
  async function submit(e: FormEvent) {
    e.preventDefault(); if (busy || !quote || pending) return; setProblem(null);
    const r = addressSchema.safeParse(read());
    if (!r.success) { const f = fieldErrors(r.error); setErrors(f as typeof errors); requestAnimationFrame(() => summary.current?.focus()); return; }
    setErrors({}); setBusy(true);
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ checkoutId: (checkoutId.current ??= crypto.randomUUID()), lines: cart, method: quote.methodId, locale, expectedTotal: quote.totalCents, address: r.data }) });
      const data = (await res.json()) as { url?: string; error?: string; fields?: typeof errors };
      if (data.url) { location.assign(data.url); return; }
      if (data.fields) { setErrors(data.fields); requestAnimationFrame(() => summary.current?.focus()); }
      else { setProblem(data.error === "changed" || data.error === "payment" || data.error === "rate" ? data.error : "server"); if (data.error === "changed") { checkoutId.current = undefined; retry(); } }
    } catch { setProblem("server"); }
    setBusy(false);
  }
  if (ready && empty) return <div className="py-16 lg:py-32"><h1 className="sr-only">{title}</h1><p className="display font-serif text-h1">{c("empty")}</p><p className="mt-4 text-stone">{c("emptyText")}</p><Link href="/shop" className="btn mt-8">{c("continue")}</Link></div>;

  const bad = (Object.entries(errors) as [Key, ErrKey | undefined][]).filter((x): x is [Key, ErrKey] => !!x[1]);
  const input = (key: Exclude<Key, "terms" | "country">, auto: string, extra: Record<string, unknown> = {}) => (
    <Field id={key} name={key} label={key === "city" && country !== "BE" ? t("cityOther") : t(key)} error={errors[key] && t(`errors.${errors[key]}`)} autoComplete={auto} onBlur={() => errors[key] && check(key)} {...extra} />
  );
  const Section = ({ step, title, children }: { step: number; title: string; children: ReactNode }) => <fieldset className="border-t border-line pt-8 pb-12"><legend className="float-left mb-7 flex w-full items-baseline gap-4 font-serif text-h3"><span aria-hidden="true" className="w-6 text-bronze">{step}</span>{title}</legend><div className="clear-both">{children}</div></fieldset>;
  const items = quote && <ul className="space-y-4">{quote.lines.map((l) => <li key={l.variantId} className="flex items-center gap-4"><span className="relative aspect-[4/5] w-20 flex-none bg-sand"><Image src={l.image} alt="" fill sizes="5rem" className="object-cover" /></span><span className="flex-1"><span className="block font-serif text-title">{l.name}</span><span className="text-xs text-stone">{l.volumeMl} ml, {l.quantity} ×</span></span><span className="text-sm tabular-nums">{moneyExact(l.lineCents, locale)}</span></li>)}</ul>;

  return (
    <div className="lg:grid lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1fr_minmax(26rem,34rem)] lg:gap-20 xl:gap-28">
      <div className="min-w-0 lg:pt-16 lg:pb-28"><h1 className="mb-10 text-h1 lg:mb-16">{title}</h1>
      <details className="group mb-8 border-y border-line lg:hidden"><summary className="flex min-h-15 items-center justify-between"><span className="flex items-center gap-2">{t("showSummary")}<ChevronIcon className="transition-transform group-open:rotate-180" /></span>{quote && <span className="font-serif text-title">{moneyExact(quote.totalCents, locale)}</span>}</summary><div className="space-y-6 pt-2 pb-6">{items}{quote && <TotalsTable quote={quote} pending={pending} />}</div></details>
      <form ref={form} onSubmit={submit} noValidate className="min-w-0">
        <div ref={summary} tabIndex={-1} role="alert" className="focus:outline-none">{bad.length > 0 && <div className="mb-8 border-l-2 border-wine bg-white px-5 py-4 text-sm"><p className="font-medium">{t("errorSummary", { count: bad.length })}</p><ul className="mt-2 space-y-1">{bad.map(([k, e]) => <li key={k}><a href={`#${k}`} className="underline underline-offset-4" onClick={(ev) => { ev.preventDefault(); document.getElementById(k)?.focus(); }}>{k === "terms" ? t("errors.terms") : `${t(k)}: ${t(`errors.${e}`)}`}</a></li>)}</ul></div>}</div>
        {Section({ step: 1, title: t("contact"), children: <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">{input("firstName", "given-name", { defaultValue: initial.name.split(" ")[0] })}{input("lastName", "family-name", { defaultValue: initial.name.split(" ").slice(1).join(" ") })}{input("email", "email", { type: "email", hint: t("emailHint"), defaultValue: initial.email })}{input("phone", "tel", { type: "tel", hint: t("phoneHint") })}</div> })}
        {Section({ step: 2, title: t("address"), children: <div className="grid grid-cols-6 gap-x-4 gap-y-5">
          <Field id="country" label={t("country")} className="col-span-6">{(a) => <span className="relative block"><select {...a} name="country" autoComplete="country" value={country} onChange={(e) => { setCountry(e.target.value); setMethod(null); }} className="field appearance-none pr-10">{countries.map((x) => <option key={x} value={x}>{countryName(x, locale)}</option>)}</select><ChevronIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2" /></span>}</Field>
          {input("street", "address-line1", { className: "col-span-4" })}{input("houseNumber", "off", { className: "col-span-2" })}{input("extra", "address-line2", { className: "col-span-6", optional: common("optional") })}{input("postalCode", "postal-code", { className: "col-span-2", ...(country === "BE" ? { inputMode: "numeric", maxLength: 4 } : {}) })}{input("city", "address-level2", { className: "col-span-4" })}</div> })}
        {Section({ step: 3, title: t("method"), children: <div className="divide-y divide-line border border-line bg-white">{quote?.methods.map((m) => <label key={m.id} className="flex items-center gap-4 px-5 py-4"><input type="radio" name="shippingMethod" value={m.id} checked={quote.methodId === m.id} onChange={() => setMethod(m.id)} className="tick" /><span className="flex-1"><span className="block font-medium">{t(m.id as "standard" | "express")}</span><span className="text-sm text-stone">{t("days", { min: m.minDays, max: m.maxDays })}</span></span><span className="text-sm tabular-nums">{m.costCents ? moneyExact(m.costCents, locale) : c("free")}</span></label>)}</div> })}
        {Section({ step: 4, title: t("payment"), children: <div className="space-y-4">
          <p className="text-sm">{provider ? t("payOn", { provider: provider.name }) : t("noProvider")}</p>
          {provider?.test && <p className="border-l-2 border-champagne bg-white px-4 py-3 text-sm">{t("testMode")}</p>}
          <ul className="flex flex-wrap gap-2">{methods.map((m) => <li key={m} className={`border border-line bg-white px-3 py-1.5 text-xs font-medium ${provider ? "" : "text-stone"}`}>{m}</li>)}</ul>
          <div className="pt-4"><label className="flex gap-3 text-sm"><input id="terms" type="checkbox" name="terms" className="tick" aria-invalid={!!errors.terms || undefined} aria-describedby={errors.terms ? "terms-error" : undefined} onChange={() => errors.terms && check("terms")} /><span>{t.rich("terms", { terms: (x) => <Link href="/terms" target="_blank" className="underline underline-offset-4">{x}</Link>, privacy: (x) => <Link href="/privacy" target="_blank" className="underline underline-offset-4">{x}</Link> })}</span></label>{errors.terms && <p id="terms-error" className="mt-2 text-sm text-wine">{t("errors.terms")}</p>}<p className="mt-3 pl-8 text-xs text-stone">{t("withdrawal", { days: returnDays })}</p></div>
          <div role="alert">{problem && <p className="border-l-2 border-wine bg-white px-4 py-3 text-sm">{t(`errors.${problem}`)}</p>}</div>
          <button className="btn w-full" disabled={busy || !quote || pending}>{busy ? t("submitting") : provider ? t("submit") : t("submitDemo")}{quote && !busy && <span className="tabular-nums">{moneyExact(quote.totalCents, locale)}</span>}</button>
        </div> })}
      </form></div>
      <aside className="relative bg-beige max-lg:hidden after:absolute after:inset-y-0 after:left-full after:w-[50vw] after:bg-beige"><div className="sticky top-0 py-16 pl-12 xl:pl-16"><div className="mb-6 flex items-baseline justify-between"><h2 className="text-h3">{t("summary")}</h2><Link href="/cart" className="link text-xs">{t("edit")}</Link></div><CartNotice note={note} error={error} retry={retry} />{quote ? <>{items}<div className="mt-7 border-t border-line pt-6"><TotalsTable quote={quote} pending={pending} /></div></> : !error && <CartSkeleton />}</div></aside>
    </div>
  );
}
