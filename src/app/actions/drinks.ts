"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { createDrink, deleteDrink, updateDrink } from "@/lib/data";
import { drinkInputSchema, uuidSchema } from "@/lib/validation";
import type { ActionResult } from "./syrups";

export async function saveDrinkAction(id: string | null, input: unknown): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Your session has expired. Please sign in again." };

  const parsed = drinkInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid drink." };

  try {
    if (id) {
      if (!uuidSchema.safeParse(id).success) return { ok: false, error: "Drink not found." };
      const updated = await updateDrink(user.id, id, parsed.data);
      if (!updated) return { ok: false, error: "Drink not found." };
      revalidatePath("/", "layout");
      return { ok: true, id };
    }
    const newId = await createDrink(user.id, parsed.data);
    revalidatePath("/", "layout");
    return { ok: true, id: newId };
  } catch {
    return { ok: false, error: "Could not save the drink. Please try again." };
  }
}

export async function deleteDrinkAction(id: string): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Your session has expired. Please sign in again." };
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: "Drink not found." };
  try {
    await deleteDrink(user.id, id);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete the drink. Please try again." };
  }
}
