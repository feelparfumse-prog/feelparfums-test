"use client";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { submitReview } from "@/app/actions";
import { Field } from "@/components/ui/field";
export function ReviewForm({ productId }: { productId: string }) {
  const t = useTranslations("reviews"), [state, action, pending] = useActionState(submitReview, null);
  if (state?.ok) return <p role="status" className="mt-6 border-l-2 border-champagne bg-white px-5 py-4">{t("done")}</p>;
  return (
    <details className="mt-8"><summary className="btn btn-outline">{t("write")}</summary>
      <form action={action} className="mt-8 grid max-w-2xl gap-5 sm:grid-cols-2">
        <input type="hidden" name="productId" value={productId} />
        <Field id="r-order" name="order" label={t("order")} required maxLength={30} /><Field id="r-email" name="email" type="email" label={t("email")} required autoComplete="email" /><Field id="r-name" name="name" label={t("name")} required maxLength={60} />
        <Field id="r-rating" label={t("rating")}>{(a) => <select {...a} name="rating" className="field" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{t("stars", { n })}</option>)}</select>}</Field>
        <Field id="r-body" label={t("body")} className="sm:col-span-2">{(a) => <textarea {...a} name="body" rows={5} required minLength={10} maxLength={1500} className="field" />}</Field>
        <p role="alert" className="text-sm text-wine empty:hidden sm:col-span-2">{state?.error && t(state.error as "errorOrder" | "errorTwice" | "errorFields")}</p>
        <button className="btn justify-self-start" disabled={pending}>{t("submit")}</button>
      </form></details>
  );
}
