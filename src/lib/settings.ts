import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { settings } from "@/db/schema";
import { DEFAULT_SETTINGS, type StoreSettings } from "@/config/commerce";

export const getSettings = cache(async (): Promise<StoreSettings> => {
  const db = await getDb();
  const row = (await db.select().from(settings).where(eq(settings.key, "store")))[0];
  return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<StoreSettings>) ?? {}) };
});
export async function saveSettings(patch: Partial<StoreSettings>) {
  const value = { ...(await getSettings()), ...patch };
  const db = await getDb();
  await db.insert(settings).values({ key: "store", value }).onConflictDoUpdate({ target: settings.key, set: { value } });
}
