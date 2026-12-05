import { neon } from "@neondatabase/serverless";
import { applyMigrations } from "../src/db/migrations.mjs";

if (!process.env.DATABASE_URL) {
  console.log("[migrate] DATABASE_URL not set; skipping (migrations also run lazily at runtime).");
  process.exit(0);
}

const sql = neon(process.env.DATABASE_URL);

try {
  await applyMigrations((text, params) => sql.query(text, params ?? []));
  console.log("[migrate] Schema is up to date.");
} catch (error) {
  console.warn("[migrate] Migration failed at build time; will retry at runtime.", error instanceof Error ? error.message : "");
}
