import { getLocale } from "next-intl/server";
import { getSettings } from "@/lib/settings";
import { money } from "@/lib/format";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [s, locale] = await Promise.all([getSettings(), getLocale()]);
  const free = s.shippingZones.find((z) => z.countries.includes("BE"))?.freeFromCents ?? null, text = s.announcement[locale];
  const bar = free === null && text.includes("{amount}") ? "" : text.replace("{amount}", money(free ?? 0, locale));
  return (
    <>
      {bar && <p className="bg-ink px-4 py-2.5 text-center text-xs text-ivory">{bar}</p>}
      <Header languages={s.languages} />
      <main id="main" tabIndex={-1} className="focus:outline-none">{children}</main>
      <Footer /><CartDrawer />
    </>
  );
}
