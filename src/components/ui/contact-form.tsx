"use client";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { sendContact } from "@/app/actions";
import { Field } from "./field";
export function ContactForm() {
  const t = useTranslations("contact"), c = useTranslations("common"), [state, action, pending] = useActionState(sendContact, null);
  if (state?.ok) return <p role="status" className="font-serif text-h3">{t("done", { email: state.info?.email ?? "" })}</p>;
  return (
    <form action={action} className="grid gap-5 self-start sm:grid-cols-2">
      <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <Field id="c-name" name="name" label={t("name")} autoComplete="name" required maxLength={120} /><Field id="c-email" name="email" type="email" label={t("email")} autoComplete="email" required />
      <Field id="c-order" name="order" label={t("order")} optional={c("optional")} maxLength={30} className="sm:col-span-2" />
      <Field id="c-message" label={t("message")} className="sm:col-span-2">{(a) => <textarea {...a} name="message" rows={7} required minLength={3} maxLength={5000} className="field" />}</Field>
      <p role="alert" className="text-sm text-wine empty:hidden sm:col-span-2">{state?.error && t(state.error as "error" | "errorFields")}</p>
      <button className="btn justify-self-start" disabled={pending}>{t("submit")}</button>
    </form>
  );
}
