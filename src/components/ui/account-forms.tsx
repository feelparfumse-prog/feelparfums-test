"use client";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { loginCustomer, registerCustomer } from "@/app/actions";
import { Field } from "./field";
type E = "errorLogin" | "errorRegister" | "errorFields" | "errorRate";
export function AccountForms() {
  const t = useTranslations("account"), [a, login, p1] = useActionState(loginCustomer, null), [b, register, p2] = useActionState(registerCustomer, null);
  return (
    <div className="grid gap-16 lg:grid-cols-2 lg:gap-28">
      <section><h2 className="text-h3">{t("login")}</h2><p className="mt-2 mb-7 text-stone">{t("loginText")}</p><form action={login} className="grid gap-5"><Field id="l-email" name="email" type="email" label={t("email")} autoComplete="email" required /><Field id="l-pw" name="password" type="password" label={t("password")} autoComplete="current-password" required /><p role="alert" className="text-sm text-wine empty:hidden">{a?.error && t(a.error as E)}</p><button className="btn" disabled={p1}>{t("login")}</button></form></section>
      <section><h2 className="text-h3">{t("register")}</h2><p className="mt-2 mb-7 text-stone">{t("registerText")}</p><form action={register} className="grid gap-5"><Field id="n-name" name="name" label={t("name")} autoComplete="name" required maxLength={120} /><Field id="n-email" name="email" type="email" label={t("email")} autoComplete="email" required /><Field id="n-pw" name="password" type="password" label={t("password")} hint={t("passwordHint")} autoComplete="new-password" required minLength={10} /><p role="alert" className="text-sm text-wine empty:hidden">{b?.error && t(b.error as E)}</p><button className="btn btn-outline" disabled={p2}>{t("register")}</button></form></section>
    </div>
  );
}
