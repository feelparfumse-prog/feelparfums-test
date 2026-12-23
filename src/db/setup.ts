/** `npm run db:setup`: creates the tables and loads the demo catalogue in DATABASE_URL. Safe to repeat. */
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import * as schema from "./schema";
import { seed } from "./seed";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) { console.log("No DATABASE_URL set. The built-in local database sets itself up on first start."); return; }
  const sql = postgres(url, { prepare: false, max: 1, onnotice: () => {} });
  try {
    const db = drizzle(sql, { schema });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    console.log("Tables are up to date.");
    console.log((await seed(db)) ? "Demo catalogue loaded." : "Catalogue already present, demo products skipped.");
  } finally { await sql.end(); }
}
main().catch((e) => { console.error("Database setup failed:", e instanceof Error ? e.message : e); process.exit(1); });
