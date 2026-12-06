import { z } from "zod";

export type SyrupDraft = { name: string; ingredients: { name: string; grams: number }[]; steps: string[] };

export const SYRUP_IMPORT_INSTRUCTIONS =
  'Extract this syrup recipe as JSON only: {"name":string,"ingredients":[{"name":string,"grams":number}],"steps":[string]}. ' +
  "Convert every quantity to grams (1 cup water=240, 1 cup sugar=200, 1 tbsp=15, 1 tsp=5, 1 oz=28). " +
  "Steps are short sentences without numbering. No markdown or extra text.";

const looseSchema = z.object({
  name: z.unknown().optional(),
  ingredients: z.array(z.unknown()).optional(),
  steps: z.array(z.unknown()).optional(),
});

const MAX_ITEMS = 30;

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function toGrams(value: unknown): number {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number.parseFloat(value) : NaN;
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(5000, Math.round(n * 10) / 10);
}

/** Parses untrusted model output into a bounded syrup draft for the user to review. */
export function parseSyrupDraft(raw: string): SyrupDraft | null {
  const text = raw.replace(/```(?:json)?/gi, "");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;

  let data: unknown;
  try {
    data = JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
  const parsed = looseSchema.safeParse(data);
  if (!parsed.success) return null;

  const ingredients = (parsed.data.ingredients ?? [])
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const obj = item as Record<string, unknown>;
      const name = clean(obj.name, 80);
      return name ? { name, grams: toGrams(obj.grams) } : null;
    })
    .filter((i): i is { name: string; grams: number } => i !== null)
    .slice(0, MAX_ITEMS);

  const steps = (parsed.data.steps ?? [])
    .map((s) => clean(s, 500).replace(/^(?:step\s*)?\d+[.):-]?\s*/i, ""))
    .filter(Boolean)
    .slice(0, MAX_ITEMS);

  if (ingredients.length === 0 && steps.length === 0) return null;

  return {
    name: clean(parsed.data.name, 80) || "Imported syrup",
    ingredients: ingredients.length ? ingredients : [{ name: "", grams: 0 }],
    steps: steps.length ? steps : [""],
  };
}
