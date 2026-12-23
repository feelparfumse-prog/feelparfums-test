import "server-only";
import path from "node:path";
import { mkdirSync } from "node:fs";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

/**
 * One schema, two engines:
 * - DATABASE_URL set   → PostgreSQL / Supabase (run `npm run db:setup` once).
 * - DATABASE_URL empty → embedded PostgreSQL in ./data, created and filled automatically.
 */
async function connect(): Promise<Db> {
  if (process.env.DATABASE_URL) {
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { default: postgres } = await import("postgres");
    // prepare:false keeps this compatible with Supabase's transaction pooler.
    return drizzle(postgres(process.env.DATABASE_URL, { prepare: false, max: 5 }), { schema });
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const { seed } = await import("./seed");
  // Serverless hosts have no lasting disk: fall back to a throwaway in-memory demo.
  const dir = process.env.VERCEL ? "memory://" : path.join(/* turbopackIgnore: true */ process.cwd(), process.env.LOCAL_DB_DIR ?? "data/db");
  if (!dir.startsWith("memory")) mkdirSync(dir, { recursive: true });
  const db = drizzle(new PGlite(dir), { schema });
  await migrate(db, { migrationsFolder: path.join(/* turbopackIgnore: true */ process.cwd(), "src/db/migrations") });
  await seed(db as unknown as Db);
  return db as unknown as Db;
}

const store = globalThis as unknown as { __feelDb?: Promise<Db> };
export function getDb(): Promise<Db> {
  store.__feelDb ??= connect().catch((e) => { store.__feelDb = undefined; throw e; });
  return store.__feelDb;
}
