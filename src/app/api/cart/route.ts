import { quoteCart } from "@/lib/orders";
import { sameOrigin } from "@/lib/request";
import { cartSchema } from "@/lib/validation";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "origin" }, { status: 403 });
  const p = cartSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "invalid" }, { status: 400 });
  return Response.json(await quoteCart(p.data.lines, p.data.country, p.data.method, p.data.locale));
}
