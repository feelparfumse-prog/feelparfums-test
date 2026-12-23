import { LOGO_LINE, LOGO_STACKED } from "./logo-paths";
/** `line` for headers, `stacked` for the footer and large settings. Colour follows the text colour. */
export function Logo({ variant = "line", className }: { variant?: "line" | "stacked"; className?: string }) {
  const l = variant === "line" ? LOGO_LINE : LOGO_STACKED;
  return <svg viewBox={l.vb} fill="currentColor" role="img" aria-label="FEEL PARFUMS" className={className}><path d={l.d} /></svg>;
}
