import { desc } from "drizzle-orm";
import { getDb } from "@/db/client";
import { subscribers } from "@/db/schema";
import { getUser } from "@/lib/auth";
// Leading =, +, - and @ are neutralised so a spreadsheet never runs them as a formula.
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? "'" : "") + v.replace(/"/g, '""')}"`;
export async function GET() {
  if ((await getUser())?.role !== "admin") return new Response("Not found", { status: 404 });
  const rows = await (await getDb()).select().from(subscribers).orderBy(desc(subscribers.createdAt));
  return new Response(["email,language,since,consent", ...rows.map((r) => [r.email, r.locale, r.createdAt.toISOString(), r.consentText].map(cell).join(","))].join("\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=subscribers.csv", "Cache-Control": "no-store" } });
}
