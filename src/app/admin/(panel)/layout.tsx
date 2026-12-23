import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getPaymentProvider } from "@/payments";
import { Logo } from "@/components/brand/logo";
import { adminLogout } from "../actions";
const NAV = [["Overview", "/admin"], ["Products", "/admin/products"], ["Brands and categories", "/admin/catalogue"], ["Orders", "/admin/orders"], ["Customers", "/admin/customers"], ["Inbox", "/admin/inbox"], ["Settings", "/admin/settings"]] as const;
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin(), pay = getPaymentProvider();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="on-dark bg-ink text-ivory lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto"><div className="flex flex-col p-5 lg:h-full lg:p-7"><Link href="/admin"><Logo className="h-4 w-auto" /></Link>
        <nav aria-label="Admin" className="mt-5 lg:mt-12"><ul className="no-bar flex gap-5 overflow-x-auto text-sm lg:flex-col lg:gap-1">{NAV.map(([l, h]) => <li key={h}><Link href={h} className="block py-2 whitespace-nowrap text-[#d6cdc0] hover:text-ivory">{l}</Link></li>)}</ul></nav>
        <div className="mt-4 flex items-center justify-between gap-4 border-t border-charcoal pt-4 text-xs text-[#b9afa1] lg:mt-auto lg:block"><p className="truncate">{user.email}</p><div className="flex gap-4 lg:mt-3"><Link href="/nl" className="link text-ivory">View shop</Link><form action={adminLogout}><button className="link text-ivory">Log out</button></form></div></div></div></aside>
      <div className="min-w-0">{(!pay || pay.testMode) && <p className="border-b border-line bg-[#f1e2c4] px-5 py-2.5 text-sm lg:px-10">{pay ? `${pay.id === "stripe" ? "Stripe" : "Mollie"} runs in test mode. No real money is charged.` : "Demonstration mode: no payment provider is connected, so orders are recorded without payment."}</p>}<main className="p-5 pb-16 lg:p-10">{children}</main></div>
    </div>
  );
}
