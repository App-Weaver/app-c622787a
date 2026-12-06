/**
 * App-owned schema migrations. Applied in order and recorded in app_migrations.
 * Never touches the managed neon_auth schema.
 * @type {{ id: string; statements: string[] }[]}
 */
export const migrations = [
  {
    id: "0001_init",
    statements: [
      `CREATE TABLE IF NOT EXISTS syrups (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id text NOT NULL,
        name text NOT NULL,
        ingredients jsonb NOT NULL DEFAULT '[]'::jsonb,
        steps jsonb NOT NULL DEFAULT '[]'::jsonb,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS syrups_user_updated_idx ON syrups (user_id, updated_at DESC)`,
      `CREATE TABLE IF NOT EXISTS drinks (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id text NOT NULL,
        name text NOT NULL,
        base_drink text NOT NULL,
        components jsonb NOT NULL DEFAULT '[]'::jsonb,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS drinks_user_updated_idx ON drinks (user_id, updated_at DESC)`,
    ],
  },
  {
    id: "0002_syrup_color",
    statements: [`ALTER TABLE syrups ADD COLUMN IF NOT EXISTS color text`],
  },
  {
    id: "0003_drink_vessel",
    statements: [`ALTER TABLE drinks ADD COLUMN IF NOT EXISTS vessel text`],
  },
];

/**
 * @param {(text: string, params?: unknown[]) => Promise<unknown>} run
 */
export async function applyMigrations(run) {
  await run(`CREATE TABLE IF NOT EXISTS app_migrations (
    id text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`);
  const rows = /** @type {{ id: string }[]} */ (await run(`SELECT id FROM app_migrations`));
  const applied = new Set(rows.map((r) => r.id));
  for (const migration of migrations) {
    if (applied.has(migration.id)) continue;
    for (const statement of migration.statements) {
      await run(statement);
    }
    await run(`INSERT INTO app_migrations (id) VALUES ($1) ON CONFLICT (id) DO NOTHING`, [migration.id]);
  }
}
