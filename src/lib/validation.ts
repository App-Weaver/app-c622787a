import { z } from "zod";
import { BASE_DRINK_KEYS, HEX_COLOR, VESSEL_KEYS } from "@/lib/drinks/catalog";

const grams = z.coerce.number().finite().min(0).max(5000);
const color = z.string().regex(HEX_COLOR, "Pick a valid color");

export const syrupInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  color: color.optional(),
  ingredients: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Ingredient name is required").max(80),
        grams: grams.refine((g) => g > 0, "Quantity must be greater than 0"),
      }),
    )
    .min(1, "Add at least one ingredient")
    .max(30),
  steps: z.array(z.string().trim().min(1, "Steps cannot be empty").max(500)).min(1, "Add at least one step").max(30),
});

export type SyrupInput = z.infer<typeof syrupInputSchema>;

export const componentSchema = z.object({
  id: z.string().trim().min(1).max(64),
  type: z.enum(["espresso", "brewed_coffee", "cold_brew", "water", "milk", "ice", "milk_foam", "syrup", "topping"]),
  label: z.string().trim().min(1).max(80),
  grams,
  syrupId: z.uuid().optional(),
  toppingKey: z.string().trim().max(40).optional(),
  color: color.optional(),
});

export const drinkInputSchema = z.object({
  name: z.string().trim().min(1, "Name your drink").max(80),
  baseDrink: z.enum(BASE_DRINK_KEYS),
  vessel: z.enum(VESSEL_KEYS).optional(),
  components: z.array(componentSchema).min(1, "Add at least one ingredient").max(40),
});

export type DrinkInput = z.infer<typeof drinkInputSchema>;

export const uuidSchema = z.uuid();
