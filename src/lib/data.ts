import "server-only";
import { query } from "@/lib/db";
import type { DrinkInput, SyrupInput } from "@/lib/validation";
import { HEX_COLOR, getBaseDrink, isVessel, syrupColor, type DrinkComponent, type Vessel } from "@/lib/drinks/catalog";

export type Syrup = {
  id: string;
  name: string;
  color: string;
  ingredients: { name: string; grams: number }[];
  steps: string[];
  updatedAt: string;
};

export type Drink = {
  id: string;
  name: string;
  baseDrink: string;
  vessel: Vessel;
  components: DrinkComponent[];
  updatedAt: string;
};

type SyrupRow = { id: string; name: string; color: string | null; ingredients: unknown; steps: unknown; updated_at: string | Date };
type DrinkRow = { id: string; name: string; base_drink: string; vessel: string | null; components: unknown; updated_at: string | Date };

function toSyrup(row: SyrupRow): Syrup {
  return {
    id: row.id,
    name: row.name,
    color: row.color && HEX_COLOR.test(row.color) ? row.color : syrupColor(row.id),
    ingredients: Array.isArray(row.ingredients) ? (row.ingredients as Syrup["ingredients"]) : [],
    steps: Array.isArray(row.steps) ? (row.steps as string[]) : [],
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function toDrink(row: DrinkRow): Drink {
  return {
    id: row.id,
    name: row.name,
    baseDrink: row.base_drink,
    vessel: isVessel(row.vessel) ? row.vessel : getBaseDrink(row.base_drink).vessel,
    components: Array.isArray(row.components) ? (row.components as DrinkComponent[]) : [],
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

export async function listSyrups(userId: string): Promise<Syrup[]> {
  const rows = await query<SyrupRow>(
    `SELECT id, name, color, ingredients, steps, updated_at FROM syrups WHERE user_id = $1 ORDER BY lower(name)`,
    [userId],
  );
  return rows.map(toSyrup);
}

export async function getSyrup(userId: string, id: string): Promise<Syrup | null> {
  const rows = await query<SyrupRow>(
    `SELECT id, name, color, ingredients, steps, updated_at FROM syrups WHERE user_id = $1 AND id = $2`,
    [userId, id],
  );
  return rows[0] ? toSyrup(rows[0]) : null;
}

export async function createSyrup(userId: string, input: SyrupInput): Promise<string> {
  const rows = await query<{ id: string }>(
    `INSERT INTO syrups (user_id, name, color, ingredients, steps) VALUES ($1, $2, $3, $4::jsonb, $5::jsonb) RETURNING id`,
    [userId, input.name, input.color ?? null, JSON.stringify(input.ingredients), JSON.stringify(input.steps)],
  );
  return rows[0].id;
}

export async function updateSyrup(userId: string, id: string, input: SyrupInput): Promise<boolean> {
  const rows = await query<{ id: string }>(
    `UPDATE syrups SET name = $3, color = COALESCE($4, color), ingredients = $5::jsonb, steps = $6::jsonb, updated_at = now()
     WHERE user_id = $1 AND id = $2 RETURNING id`,
    [userId, id, input.name, input.color ?? null, JSON.stringify(input.ingredients), JSON.stringify(input.steps)],
  );
  return rows.length > 0;
}

export async function deleteSyrup(userId: string, id: string): Promise<boolean> {
  const rows = await query<{ id: string }>(`DELETE FROM syrups WHERE user_id = $1 AND id = $2 RETURNING id`, [userId, id]);
  return rows.length > 0;
}

/**
 * Drinks reference syrups by id, so syrup names always reflect the latest saved syrup.
 * Syrups that were deleted are flagged in the label.
 */
function withLiveSyrups(drink: Drink, syrups: Map<string, Syrup>): Drink {
  return {
    ...drink,
    components: drink.components.map((c) => {
      if (c.type !== "syrup" || !c.syrupId) return c;
      const syrup = syrups.get(c.syrupId);
      if (!syrup) return { ...c, label: c.label.endsWith("(deleted)") ? c.label : `${c.label} (deleted)` };
      return { ...c, label: syrup.name, color: syrup.color };
    }),
  };
}

export async function listDrinks(userId: string): Promise<Drink[]> {
  const [rows, syrups] = await Promise.all([
    query<DrinkRow>(
      `SELECT id, name, base_drink, vessel, components, updated_at FROM drinks WHERE user_id = $1 ORDER BY updated_at DESC`,
      [userId],
    ),
    listSyrups(userId),
  ]);
  const map = new Map(syrups.map((s) => [s.id, s]));
  return rows.map((r) => withLiveSyrups(toDrink(r), map));
}

export async function getDrink(userId: string, id: string): Promise<{ drink: Drink; syrups: Syrup[] } | null> {
  const [rows, syrups] = await Promise.all([
    query<DrinkRow>(
      `SELECT id, name, base_drink, vessel, components, updated_at FROM drinks WHERE user_id = $1 AND id = $2`,
      [userId, id],
    ),
    listSyrups(userId),
  ]);
  if (!rows[0]) return null;
  const map = new Map(syrups.map((s) => [s.id, s]));
  return { drink: withLiveSyrups(toDrink(rows[0]), map), syrups };
}

export async function createDrink(userId: string, input: DrinkInput): Promise<string> {
  const rows = await query<{ id: string }>(
    `INSERT INTO drinks (user_id, name, base_drink, vessel, components) VALUES ($1, $2, $3, $4, $5::jsonb) RETURNING id`,
    [userId, input.name, input.baseDrink, input.vessel ?? null, JSON.stringify(input.components)],
  );
  return rows[0].id;
}

export async function updateDrink(userId: string, id: string, input: DrinkInput): Promise<boolean> {
  const rows = await query<{ id: string }>(
    `UPDATE drinks SET name = $3, base_drink = $4, vessel = $5, components = $6::jsonb, updated_at = now()
     WHERE user_id = $1 AND id = $2 RETURNING id`,
    [userId, id, input.name, input.baseDrink, input.vessel ?? null, JSON.stringify(input.components)],
  );
  return rows.length > 0;
}

export async function deleteDrink(userId: string, id: string): Promise<boolean> {
  const rows = await query<{ id: string }>(`DELETE FROM drinks WHERE user_id = $1 AND id = $2 RETURNING id`, [userId, id]);
  return rows.length > 0;
}
