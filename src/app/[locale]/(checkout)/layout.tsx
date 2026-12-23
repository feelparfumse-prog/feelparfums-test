import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/brand/logo";
/** Checkout keeps distractions out: logo, form, and the legal essentials. */
export default async function CheckoutLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("footer");
  return <><header className="border-b border-line"><div className="wrap flex h-16 items-center justify-center lg:h-20"><Link href="/" className="py-2"><Logo className="h-[1.125rem] w-auto lg:h-6" /></Link></div></header><main id="main" tabIndex={-1} className="wrap pt-10 pb-24 focus:outline-none lg:pt-16">{children}</main><footer className="border-t border-line"><ul className="wrap flex flex-wrap gap-x-7 gap-y-2 py-6 text-xs text-stone">{([["shipping", "/shipping"], ["returns", "/returns"], ["withdraw", "/withdraw"], ["terms", "/terms"], ["privacy", "/privacy"]] as const).map(([k, h]) => <li key={k}><Link href={h} className="link-quiet">{t(k)}</Link></li>)}</ul></footer></>;
}
