import "server-only";
import Stripe from "stripe";
import type { PaymentProvider, PaymentResult } from "./types";

const map = (s: Stripe.Checkout.Session): PaymentResult => ({
  ref: s.id, orderId: s.client_reference_id, amountCents: s.amount_total ?? 0,
  status: s.payment_status === "paid" ? "paid" : s.status === "expired" ? "expired" : "open",
});

export function stripeProvider(key: string, webhookSecret: string | undefined): PaymentProvider {
  const stripe = new Stripe(key);
  return {
    id: "stripe", testMode: !key.includes("_live_"),
    async create(order, urls) {
      const session = await stripe.checkout.sessions.create({
        mode: "payment", client_reference_id: order.id, customer_email: order.email, locale: order.locale as "nl" | "fr" | "en",
        // Payment methods (Bancontact, cards, PayPal, Apple Pay, Google Pay) follow your Stripe Dashboard settings.
        line_items: [
          ...order.items.map((i) => ({ quantity: i.quantity, price_data: { currency: "eur", unit_amount: i.unitCents, product_data: { name: `${i.name}, ${i.volumeMl} ml`, description: i.brand } } })),
          ...(order.shippingCents ? [{ quantity: 1, price_data: { currency: "eur", unit_amount: order.shippingCents, product_data: { name: { nl: "Verzending", fr: "Livraison", en: "Shipping" }[order.locale] ?? "Shipping" } } }] : []),
        ],
        success_url: urls.success, cancel_url: urls.cancel, metadata: { orderId: order.id },
      }, { idempotencyKey: `order-${order.id}` });
      if (!session.url) throw new Error("Stripe returned no payment page");
      return { ref: session.id, redirectUrl: session.url };
    },
    async status(ref) { return map(await stripe.checkout.sessions.retrieve(ref)); },
    async webhook(req) {
      if (!webhookSecret) throw new Error("STRIPE_WEBHOOK_SECRET is missing");
      const event = await stripe.webhooks.constructEventAsync(await req.text(), req.headers.get("stripe-signature") ?? "", webhookSecret);
      switch (event.type) {
        case "checkout.session.completed": case "checkout.session.async_payment_succeeded": case "checkout.session.expired": return map(event.data.object);
        case "checkout.session.async_payment_failed": return { ...map(event.data.object), status: "failed" };
        default: return null;
      }
    },
  };
}
