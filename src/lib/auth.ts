import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, randomUUID, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { and, eq, gt, lt, ne } from "drizzle-orm";
import { getDb } from "@/db/client";
import { sessions, users } from "@/db/schema";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const COOKIE = "feel_session", DAYS = 30, ADMIN_HOURS = 12;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export async function hashPassword(pw: string) { const salt = randomBytes(16); return `${salt.toString("hex")}:${(await scrypt(pw, salt, 64)).toString("hex")}`; }
export async function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":"); if (!salt || !hash) return false;
  const a = Buffer.from(hash, "hex"), b = await scrypt(pw, Buffer.from(salt, "hex"), 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function startSession(user: { id: string; role: string }) {
  const db = await getDb(), token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + (user.role === "admin" ? ADMIN_HOURS : DAYS * 24) * 3_600_000);
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db.insert(sessions).values({ tokenHash: sha(token), userId: user.id, expiresAt });
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !process.env.INSECURE_COOKIES, path: "/", expires: expiresAt });
}
export async function endSession() {
  const jar = await cookies(), token = jar.get(COOKIE)?.value;
  if (token) await (await getDb()).delete(sessions).where(eq(sessions.tokenHash, sha(token)));
  jar.delete(COOKIE);
}
export const getUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value; if (!token) return null;
  const row = (await (await getDb()).select({ user: users }).from(sessions).innerJoin(users, eq(users.id, sessions.userId)).where(and(eq(sessions.tokenHash, sha(token)), gt(sessions.expiresAt, new Date()))))[0];
  return row ? { id: row.user.id, email: row.user.email, name: row.user.name, role: row.user.role } : null;
});
/** Every admin page AND every admin action calls this; hiding a link is not protection. */
export async function requireAdmin() { const u = await getUser(); if (u?.role !== "admin") redirect("/admin/login"); return u; }

export const adminConfigured = () => !!process.env.ADMIN_EMAIL && (process.env.ADMIN_PASSWORD?.length ?? 0) >= 12;

let decoy: Promise<string> | undefined;
export async function login(emailRaw: string, password: string, role: "customer" | "admin") {
  const db = await getDb(), email = emailRaw.trim().toLowerCase();
  if (role === "admin" && adminConfigured() && email === process.env.ADMIN_EMAIL!.trim().toLowerCase()) await syncAdmin(email);
  const user = (await db.select().from(users).where(eq(users.email, email)))[0];
  // Same work for unknown addresses, so response time does not reveal who has an account.
  const ok = await verifyPassword(password, user?.passwordHash ?? (await (decoy ??= hashPassword("decoy"))));
  if (!user || !ok || user.role !== role) return false;
  await startSession(user); return true;
}
/** The environment is the source of truth for the owner account: change the variable to change the password. */
async function syncAdmin(email: string) {
  const db = await getDb(), pw = process.env.ADMIN_PASSWORD!, found = (await db.select().from(users).where(eq(users.email, email)))[0];
  if (!found) { await db.insert(users).values({ id: randomUUID(), email, name: "Admin", role: "admin", passwordHash: await hashPassword(pw) }); return; }
  if (found.role === "admin" && (await verifyPassword(pw, found.passwordHash))) return;
  await db.update(users).set({ role: "admin", passwordHash: await hashPassword(pw) }).where(eq(users.id, found.id));
  await db.delete(sessions).where(and(eq(sessions.userId, found.id), ne(sessions.tokenHash, "")));
}
export async function register(emailRaw: string, password: string, name: string) {
  const db = await getDb(), email = emailRaw.trim().toLowerCase();
  if (email === process.env.ADMIN_EMAIL?.trim().toLowerCase()) return false;
  const made = (await db.insert(users).values({ id: randomUUID(), email, name, passwordHash: await hashPassword(password) }).onConflictDoNothing().returning())[0];
  if (!made) return false;
  await startSession(made); return true;
}
