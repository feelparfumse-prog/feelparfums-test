import { SITE } from "@/config/site";
import { getUser } from "@/lib/auth";
import { createOrder, getOrder, quoteCart, setPaymentRef } from "@/lib/orders";
import { allow, sameOrigin } from "@/lib/request";
import { checkoutSchema, fieldErrors } from "@/lib/validation";
import { getPaymentProvider } from "@/payments";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "server" }, { status: 403 });
  if (!(await allow("checkout", 20, 600))) return Response.json({ error: "rate" }, { status: 429 });
  const p = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "fields", fields: fieldErrors(p.error) }, { status: 422 });
  const { address: { email, terms: _terms, ...address }, lines, method, locale, checkoutId, expectedTotal } = p.data;
  const statusUrl = (token: string) => `${SITE.url}/${locale}/checkout/status/${token}`;

  const provider = getPaymentProvider();
  let order = await getOrder({ checkoutId });
  if (order && order.paymentStatus !== "open" && order.paymentStatus !== "not_configured") return Response.json({ url: `/${locale}/checkout/status/${order.accessToken}` });
  if (!order) {
    const quote = await quoteCart(lines, address.country, method, locale);
    // Never charge an amount the customer has not seen.
    if (!quote.lines.length || quote.removed.length || quote.adjusted.length || quote.totalCents !== expectedTotal || !quote.methodId) return Response.json({ error: "changed" }, { status: 409 });
    order = await createOrder({ checkoutId, email: email.toLowerCase(), address: { ...address, postalCode: address.postalCode.toUpperCase() }, locale, userId: (await getUser())?.id ?? null, quote, hasProvider: !!provider, providerId: provider?.id ?? null });
  }
  if (!provider) return Response.json({ url: `/${locale}/checkout/status/${order.accessToken}` });
  try {
    const pay = await provider.create(order, { success: statusUrl(order.accessToken), cancel: `${SITE.url}/${locale}/checkout`, webhook: `${SITE.url}/api/webhooks/${provider.id}` });
    await setPaymentRef(order.id, pay.ref);
    return Response.json({ url: pay.redirectUrl });
  } catch (e) {
    console.error("Payment page failed:", e instanceof Error ? e.message : e);
    return Response.json({ error: "payment" }, { status: 502 });
  }
}
