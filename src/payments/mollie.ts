import "server-only";
import type { PaymentProvider, PaymentResult } from "./types";

type MolliePayment = { id: string; status: string; amount: { value: string }; amountRefunded?: { value: string }; metadata?: { orderId?: string }; _links?: { checkout?: { href: string } } };
const cents = (v: string) => Math.round(Number(v) * 100);
export function mapMollie(p: MolliePayment): PaymentResult {
  const refunded = p.amountRefunded && cents(p.amountRefunded.value) >= cents(p.amount.value);
  const status = refunded ? "refunded" : p.status === "paid" ? "paid" : p.status === "expired" ? "expired" : p.status === "failed" || p.status === "canceled" ? "failed" : "open";
  return { ref: p.id, orderId: p.metadata?.orderId ?? null, amountCents: cents(p.amount.value), status };
}

export function mollieProvider(key: string, base = "https://api.mollie.com/v2"): PaymentProvider {
  const call = async (path: string, body?: unknown, idem?: string): Promise<MolliePayment> => {
    const r = await fetch(base + path, { method: body ? "POST" : "GET", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...(idem ? { "Idempotency-Key": idem } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(12_000), cache: "no-store" });
    if (!r.ok) throw new Error(`Mollie answered ${r.status}`);
    return r.json();
  };
  const status = async (ref: string) => mapMollie(await call(`/payments/${encodeURIComponent(ref)}`));
  return {
    id: "mollie", testMode: key.startsWith("test_"), status,
    async create(order, urls) {
      const p = await call("/payments", {
        amount: { currency: "EUR", value: (order.totalCents / 100).toFixed(2) }, description: `FEEL PARFUMS ${order.id}`, redirectUrl: urls.success, cancelUrl: urls.cancel,
        // Mollie only accepts public webhook addresses. Locally the status page checks the payment instead.
        ...(urls.webhook.startsWith("https://") ? { webhookUrl: urls.webhook } : {}),
        locale: { nl: "nl_BE", fr: "fr_BE", en: "en_GB" }[order.locale] ?? "nl_BE", metadata: { orderId: order.id },
      }, `order-${order.id}`);
      const href = p._links?.checkout?.href; if (!href) throw new Error("Mollie returned no payment page");
      return { ref: p.id, redirectUrl: href };
    },
    // Mollie webhooks carry only an id; fetching that payment with our key is the verification.
    async webhook(req) { const id = new URLSearchParams(await req.text()).get("id"); return id && /^tr_\w+$/.test(id) ? status(id) : null; },
  };
}
