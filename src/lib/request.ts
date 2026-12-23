import "server-only";
import { headers } from "next/headers";

const buckets = new Map<string, { n: number; until: number }>();
/** Small in-memory limiter. With several server instances, replace it with a shared store. */
export async function allow(action: string, max: number, seconds: number): Promise<boolean> {
  const h = await headers(), ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local", key = `${action}:${ip}`, now = Date.now();
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.until < now) buckets.delete(k);
  const b = buckets.get(key);
  if (!b || b.until < now) { buckets.set(key, { n: 1, until: now + seconds * 1000 }); return true; }
  return ++b.n <= max;
}
/** Rejects cross-site POSTs to our own JSON endpoints. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host")); } catch { return false; }
}
