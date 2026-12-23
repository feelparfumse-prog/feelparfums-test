import type { ComponentProps, ReactNode } from "react";
/** Label, control, hint and error, wired together for assistive technology. */
export function Field({ id, label, hint, error, optional, className = "", children, ...input }: { id: string; label: string; hint?: string; error?: string; optional?: string; className?: string; children?: (a11y: { id: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode } & Omit<ComponentProps<"input">, "children">) {
  const by = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  const a11y = { id, "aria-invalid": error ? (true as const) : undefined, "aria-describedby": by };
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}{optional && <span className="font-normal text-stone"> ({optional})</span>}</label>
      {children ? children(a11y) : <input className="field" {...input} {...a11y} />}
      {error ? <p id={`${id}-error`} className="mt-1.5 text-sm text-wine">{error}</p> : hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-stone">{hint}</p>}
    </div>
  );
}
