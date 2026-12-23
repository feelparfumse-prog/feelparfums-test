import type { PaymentStatus } from "@/config/commerce";
import type { orderItems, orders } from "@/db/schema";
export type OrderWithItems = typeof orders.$inferSelect & { items: (typeof orderItems.$inferSelect)[] };
export type PaymentResult = { ref: string; orderId: string | null; status: Extract<PaymentStatus, "open" | "paid" | "failed" | "expired" | "refunded">; amountCents: number };

/** Add a provider by implementing this interface and registering it in ./index.ts. */
export interface PaymentProvider {
  id: "stripe" | "mollie";
  testMode: boolean;
  /** Creates a hosted payment page. The customer enters card details there, never on this site. */
  create(order: OrderWithItems, urls: { success: string; cancel: string; webhook: string }): Promise<{ ref: string; redirectUrl: string }>;
  /** Asks the provider for the truth. Never trust the redirect alone. */
  status(ref: string): Promise<PaymentResult>;
  /** Verifies and reads an incoming webhook. Returns null for events we ignore; throws if forged. */
  webhook(req: Request): Promise<PaymentResult | null>;
}
