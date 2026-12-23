import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminConfigured, getUser } from "@/lib/auth";
import { Logo } from "@/components/brand/logo";
import { LoginForm } from "@/components/admin/forms";
export const metadata: Metadata = { title: "Log in" };
export default async function Login() {
  if ((await getUser())?.role === "admin") redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center p-6"><div className="w-full max-w-sm"><Logo className="mb-12 h-5 w-auto" /><h1 className="mb-7 text-h3">Shop admin</h1>
      {adminConfigured() ? <LoginForm /> : <div className="border-l-2 border-champagne bg-white p-5 text-sm"><p className="font-medium">No admin account yet</p><p className="mt-2 text-stone">Set <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code> (at least 12 characters) in <code>.env.local</code> or your host’s environment settings, then restart. There is no default password.</p></div>}</div></main>
  );
}
