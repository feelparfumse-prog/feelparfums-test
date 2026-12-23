import { applyPayment } from "@/lib/orders";
import { getPaymentProvider } from "@/payments";
export async function POST(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const provider = getPaymentProvider();
  if (!provider || provider.id !== (await params).provider) return new Response("Not configured", { status: 404 });
  try { const r = await provider.webhook(req); if (r) await applyPayment(r); return new Response("ok"); }
  catch (e) { console.error("Webhook rejected:", e instanceof Error ? e.message : e); return new Response("Rejected", { status: 400 }); }
}
