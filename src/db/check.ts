/** Verify that the supplied Supabase SQL dump and the shop's server connection agree. */
import postgres from "postgres";

const requiredTables = [
  "brands", "categories", "messages", "order_items", "orders", "product_categories",
  "products", "reviews", "sessions", "settings", "subscribers", "users", "variants",
] as const;

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing. Add the Supabase Transaction Pooler URI to .env.local.");

  const sql = postgres(url, { prepare: false, max: 1, onnotice: () => {} });
  try {
    const roleRows = await sql<{ current_user: string; bypass_rls: boolean }[]>`
      SELECT current_user, rolbypassrls AS bypass_rls
      FROM pg_roles WHERE rolname = current_user
    `;
    const role = roleRows[0];
    if (!role) throw new Error("Could not identify the PostgreSQL role used by DATABASE_URL.");
    const { current_user: currentUser, bypass_rls: bypassRls } = role;

    const tables = await sql<{
      name: string; owner: string; rls: boolean; force_rls: boolean;
      can_select: boolean; can_insert: boolean; can_update: boolean; can_delete: boolean;
    }[]>`
      SELECT c.relname AS name, pg_get_userbyid(c.relowner) AS owner,
        c.relrowsecurity AS rls, c.relforcerowsecurity AS force_rls,
        has_table_privilege(current_user, c.oid, 'SELECT') AS can_select,
        has_table_privilege(current_user, c.oid, 'INSERT') AS can_insert,
        has_table_privilege(current_user, c.oid, 'UPDATE') AS can_update,
        has_table_privilege(current_user, c.oid, 'DELETE') AS can_delete
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relkind = 'r'
        AND c.relname IN ('brands', 'categories', 'messages', 'order_items', 'orders', 'product_categories', 'products', 'reviews', 'sessions', 'settings', 'subscribers', 'users', 'variants')
      ORDER BY c.relname
    `;

    const found = new Set(tables.map((t) => t.name));
    const missing = requiredTables.filter((name) => !found.has(name));
    if (missing.length) throw new Error(`Missing public tables: ${missing.join(", ")}. Run supabase-setup.sql in an empty Supabase project.`);

    const badRls = tables.filter((t) => !t.rls || t.force_rls);
    if (badRls.length) throw new Error(`RLS configuration differs from the app migrations: ${badRls.map((t) => t.name).join(", ")}. RLS must be enabled and not forced for the server-owned connection.`);

    const noAccess = tables.filter((t) => !(bypassRls || currentUser === t.owner) || !t.can_select || !t.can_insert || !t.can_update || !t.can_delete);
    if (noAccess.length) throw new Error(`The DATABASE_URL role cannot safely perform all shop operations on: ${noAccess.map((t) => t.name).join(", ")}. Use the Supabase Transaction Pooler connection as the database owner (normally postgres), not the public anon key.`);

    const migrations = await sql<{ count: number }[]>`SELECT count(*)::int AS count FROM drizzle.__drizzle_migrations`;
    const migrationCount = migrations[0]?.count ?? 0;
    if (migrationCount < 2) throw new Error("Expected the two app migrations (schema + RLS). Apply supabase-setup.sql or run npm run db:setup.");

    const seeded = await sql<{ value: unknown }[]>`SELECT value FROM public.settings WHERE key = 'seeded'`;
    console.log("Supabase connection: OK");
    console.log(`Database role: ${currentUser}${bypassRls ? " (BYPASSRLS)" : ""}`);
    console.log(`Shop tables: ${tables.length}/${requiredTables.length}; RLS enabled on all; server privileges verified.`);
    console.log(`Drizzle migrations: ${migrationCount}; demo seed marker: ${seeded[0] ? JSON.stringify(seeded[0].value) : "not found"}.`);
    console.log("The application can use this DATABASE_URL for server-side database access.");
  } finally {
    await sql.end();
  }
}

main().catch((error: unknown) => {
  console.error("Supabase check failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
