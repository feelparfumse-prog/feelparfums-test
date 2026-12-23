import "server-only";
import { mollieProvider } from "./mollie";
import { stripeProvider } from "./stripe";
import type { PaymentProvider } from "./types";
export type * from "./types";

export const PAYMENT_METHODS = ["Bancontact", "Visa", "Mastercard", "PayPal", "Apple Pay", "Google Pay"] as const;

/** Keys are read on the server only. Without them the shop runs in demonstration mode and never claims a payment. */
export function getPaymentProvider(): PaymentProvider | null {
  const want = process.env.PAYMENT_PROVIDER, s = process.env.STRIPE_SECRET_KEY, m = process.env.MOLLIE_API_KEY;
  if (m && want !== "stripe") return mollieProvider(m, process.env.MOLLIE_API_BASE || undefined);
  if (s && want !== "mollie") return stripeProvider(s, process.env.STRIPE_WEBHOOK_SECRET);
  return null;
}
