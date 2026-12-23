import type { Metadata } from "next";
import { cormorant, instrument } from "@/lib/fonts";
import "../globals.css";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Admin | FEEL PARFUMS", template: "%s | FEEL PARFUMS Admin" }, robots: { index: false, follow: false } };
export default function AdminRoot({ children }: { children: React.ReactNode }) { return <html lang="en" className={`${cormorant.variable} ${instrument.variable}`}><body className="[--text-h2:clamp(2.25rem,1.6rem+2.6vw,3.5rem)]">{children}</body></html>; }
