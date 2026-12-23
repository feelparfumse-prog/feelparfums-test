/** Stand-in for api.mollie.com. Payments stay open until a test sets their status. */
import { createServer } from "node:http";
type P = { id: string; status: string; amount: { value: string }; metadata: unknown; redirectUrl: string; _links: { checkout: { href: string } } };
const all = new Map<string, P>(), body = async (q: AsyncIterable<Buffer>) => { let s = ""; for await (const c of q) s += c; return s ? JSON.parse(s) : {}; };
createServer(async (q, r) => {
  const send = (x: unknown, c = 200) => { r.writeHead(c, { "content-type": "application/json" }); r.end(JSON.stringify(x)); }, u = new URL(q.url!, "http://x"), id = u.pathname.split("/")[2] ?? "";
  if (u.pathname === "/pay") { const p = all.get(u.searchParams.get("id")!)!; r.writeHead(200, { "content-type": "text/html" }); return r.end(`<h1>Simulated bank</h1><a href="${p.redirectUrl}">Return to shop</a>`); }
  if (u.pathname === "/") return send({ ok: true });
  if (u.pathname === "/set") { const p = all.get(u.searchParams.get("id")!)!; p.status = u.searchParams.get("status")!; const a = u.searchParams.get("amount"); if (a) p.amount.value = a; return send(p); }
  if (q.headers.authorization !== "Bearer test_simulated") return send({ status: 401 }, 401);
  if (q.method === "POST" && u.pathname === "/payments") { const b = await body(q), key = `tr_${Math.random().toString(36).slice(2, 10)}`; all.set(key, { id: key, status: "open", ...b, _links: { checkout: { href: `http://localhost:4010/pay?id=${key}` } } }); return send(all.get(key), 201); }
  return all.has(id) ? send(all.get(id)) : send({ status: 404 }, 404);
}).listen(4010);
