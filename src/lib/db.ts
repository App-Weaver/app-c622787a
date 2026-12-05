import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { applyMigrations } from "@/db/migrations.mjs";

let client: NeonQueryFunction<false, false> | null = null;
let ready: Promise<void> | null = null;

function getClient() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("Database is not configured.");
    client = neon(url);
  }
  return client;
}

export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const sql = getClient();
  if (!ready) {
    ready = applyMigrations((t, p) => sql.query(t, p ?? [])).catch((error) => {
      ready = null;
      throw error;
    });
  }
  await ready;
  return (await sql.query(text, params)) as T[];
}
