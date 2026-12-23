import Stripe from "stripe";
import { describe, expect, it } from "vitest";
import { mapMollie } from "@/payments/mollie";
import { stripeProvider } from "@/payments/stripe";
describe("Mollie status mapping", () => {
  const p = (status: string, refunded?: string) => mapMollie({ id: "tr_1", status, amount: { value: "63.95" }, metadata: { orderId: "FP1" }, ...(refunded ? { amountRefunded: { value: refunded } } : {}) });
  it.each([["paid", "paid"], ["open", "open"], ["pending", "open"], ["authorized", "open"], ["canceled", "failed"], ["failed", "failed"], ["expired", "expired"]])("%s → %s", (a, b) => expect(p(a).status).toBe(b));
  it("reads amounts in cents and only a full refund as refunded", () => { expect(p("paid").amountCents).toBe(6395); expect(p("paid", "10.00").status).toBe("paid"); expect(p("paid", "63.95").status).toBe("refunded"); });
});
describe("Stripe webhook", () => {
  const secret = "whsec_unit_test", provider = stripeProvider("sk_test_unit", secret), stripe = new Stripe("sk_test_unit");
  const req = (type: string, session: object, sig?: string) => { const payload = JSON.stringify({ id: "evt_1", object: "event", type, data: { object: { id: "cs_1", client_reference_id: "FP1", amount_total: 6395, ...session } } }); return new Request("http://x", { method: "POST", body: payload, headers: { "stripe-signature": sig ?? stripe.webhooks.generateTestHeaderString({ payload, secret }) } }); };
  it("accepts a signed payment", async () => expect(await provider.webhook(req("checkout.session.completed", { payment_status: "paid" }))).toEqual({ ref: "cs_1", orderId: "FP1", amountCents: 6395, status: "paid" }));
  it("does not treat an unpaid session as paid", async () => expect((await provider.webhook(req("checkout.session.completed", { payment_status: "unpaid" })))?.status).toBe("open"));
  it("rejects a forged signature", async () => { await expect(provider.webhook(req("checkout.session.completed", { payment_status: "paid" }, "t=1,v1=bad"))).rejects.toThrow(); });
  it("knows test keys from live keys", () => { expect(provider.testMode).toBe(true); expect(stripeProvider("sk_live_x", "s").testMode).toBe(false); });
});
