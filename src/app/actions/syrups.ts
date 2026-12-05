"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { createSyrup, deleteSyrup, updateSyrup } from "@/lib/data";
import { syrupInputSchema, uuidSchema } from "@/lib/validation";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

export async function saveSyrupAction(id: string | null, input: unknown): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Your session has expired. Please sign in again." };

  const parsed = syrupInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid syrup." };

  try {
    if (id) {
      if (!uuidSchema.safeParse(id).success) return { ok: false, error: "Syrup not found." };
      const updated = await updateSyrup(user.id, id, parsed.data);
      if (!updated) return { ok: false, error: "Syrup not found." };
      revalidatePath("/", "layout");
      return { ok: true, id };
    }
    const newId = await createSyrup(user.id, parsed.data);
    revalidatePath("/", "layout");
    return { ok: true, id: newId };
  } catch {
    return { ok: false, error: "Could not save the syrup. Please try again." };
  }
}

export async function deleteSyrupAction(id: string): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Your session has expired. Please sign in again." };
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: "Syrup not found." };
  try {
    await deleteSyrup(user.id, id);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not delete the syrup. Please try again." };
  }
}
