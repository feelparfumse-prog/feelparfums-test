"use client";
import { useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Sheet } from "@/components/ui/sheet";

/** Raise VERSION when purposes change: every visitor is then asked again. */
const VERSION = 1, COOKIE = "feel_consent", MAX_AGE = 60 * 60 * 24 * 180;
export type Purpose = "analytics" | "marketing";
type Choice = Record<Purpose, boolean>;
let cached: Choice | null | undefined, sheetOpen = false;
const subs = new Set<() => void>(), emit = () => subs.forEach((f) => f());
function read(): Choice | null {
  if (cached !== undefined) return cached;
  try { const v = JSON.parse(decodeURIComponent(document.cookie.match(/(?:^|; )feel_consent=([^;]*)/)?.[1] ?? "null")); cached = v?.v === VERSION ? { analytics: !!v.analytics, marketing: !!v.marketing } : null; } catch { cached = null; }
  return cached;
}
function save(c: Choice) {
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify({ v: VERSION, at: new Date().toISOString(), ...c }))}; path=/; max-age=${MAX_AGE}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  cached = c; sheetOpen = false; emit();
}
const sub = (f: () => void) => { subs.add(f); return () => subs.delete(f); };
const setSheet = (v: boolean) => { sheetOpen = v; emit(); };

/** Wrap any analytics or advertising tag in this. Nothing inside loads until the visitor agrees. */
export function ConsentGate({ purpose, children }: { purpose: Purpose; children: ReactNode }) {
  return useSyncExternalStore(sub, () => !!read()?.[purpose], () => false) ? <>{children}</> : null;
}
export const ConsentButton = (p: ComponentProps<"button">) => <button type="button" {...p} onClick={() => setSheet(true)} />;

export function ConsentManager() {
  const t = useTranslations("consent"), choice = useSyncExternalStore(sub, read, () => undefined), open = useSyncExternalStore(sub, () => sheetOpen, () => false);
  return (
    <>
      {choice === null && !open && (
        <section aria-label={t("title")} className="fade fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory">
          <div className="wrap flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:gap-12">
            <div className="flex-1"><h2 className="font-serif text-xl">{t("title")}</h2><p className="mt-1 max-w-3xl text-sm text-stone">{t("text")} <Link href="/cookies" className="underline underline-offset-4">{t("policy")}</Link></p></div>
            <div className="grid grid-cols-2 gap-2.5 sm:flex">
              <button type="button" className="btn btn-outline min-h-12 px-5" onClick={() => save({ analytics: false, marketing: false })}>{t("reject")}</button>
              <button type="button" className="btn btn-outline min-h-12 px-5" onClick={() => save({ analytics: true, marketing: true })}>{t("accept")}</button>
              <button type="button" className="col-span-2 min-h-10 px-3 text-sm" onClick={() => setSheet(true)}><span className="link">{t("customise")}</span></button>
            </div>
          </div>
        </section>
      )}
      <Sheet open={open} onClose={() => setSheet(false)} label={t("title")}>{open && <Preferences initial={choice ?? { analytics: false, marketing: false }} />}</Sheet>
    </>
  );
}
function Preferences({ initial }: { initial: Choice }) {
  const t = useTranslations("consent"), [c, setC] = useState(initial);
  return (
    <div className="flex flex-1 flex-col overflow-y-auto p-6">
      <p className="text-sm text-stone">{t("text")}</p>
      <div className="mt-6 divide-y divide-line border-y border-line">
        <label className="flex gap-4 py-5"><input type="checkbox" className="tick mt-0.5" checked disabled readOnly /><span><span className="block font-medium">{t("necessary")}</span><span className="text-sm text-stone">{t("necessaryText")}</span></span></label>
        {(["analytics", "marketing"] as const).map((p) => <label key={p} className="flex gap-4 py-5"><input type="checkbox" className="tick mt-0.5" checked={c[p]} onChange={(e) => setC({ ...c, [p]: e.target.checked })} /><span><span className="block font-medium">{t(p)}</span><span className="text-sm text-stone">{t(`${p}Text`)}</span></span></label>)}
      </div>
      <div className="mt-auto grid gap-2.5 pt-8"><button type="button" className="btn" onClick={() => save(c)}>{t("save")}</button><div className="grid grid-cols-2 gap-2.5"><button type="button" className="btn btn-outline px-3" onClick={() => save({ analytics: false, marketing: false })}>{t("reject")}</button><button type="button" className="btn btn-outline px-3" onClick={() => save({ analytics: true, marketing: true })}>{t("accept")}</button></div></div>
    </div>
  );
}
