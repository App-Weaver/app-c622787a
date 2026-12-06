import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/session";
import { generateText, makeIdempotencyKey } from "@/lib/ai";
import { listSyrups } from "@/lib/data";
import { componentSchema } from "@/lib/validation";
import { BASE_DRINK_KEYS, formatGrams, getBaseDrink, totalGrams } from "@/lib/drinks/catalog";

const requestSchema = z.object({
  name: z.string().trim().max(80).optional(),
  baseDrink: z.enum(BASE_DRINK_KEYS),
  components: z.array(componentSchema).min(1).max(40),
});

const INSTRUCTIONS =
  "Write 2-3 short sentences of tasting notes for this coffee drink: flavor, sweetness, body and mouthfeel. Plain text only, no lists or markdown.";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, state: "unauthorized", message: "Please sign in again." }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, state: "error", message: "Invalid request." }, { status: 400 });
  }
  const parsed = requestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, state: "error", message: "Invalid drink recipe." }, { status: 400 });
  }

  const { name, baseDrink, components } = parsed.data;
  let syrups: Awaited<ReturnType<typeof listSyrups>> = [];
  try {
    syrups = await listSyrups(user.id);
  } catch {
    syrups = [];
  }
  const syrupMap = new Map(syrups.map((s) => [s.id, s]));

  const lines = components
    .filter((c) => c.grams > 0)
    .map((c) => {
      if (c.type === "syrup" && c.syrupId && syrupMap.has(c.syrupId)) {
        const s = syrupMap.get(c.syrupId)!;
        const recipe = s.ingredients.map((i) => `${i.name} ${formatGrams(i.grams)}`).join(", ");
        return `- ${s.name} (homemade syrup made from ${recipe}): ${formatGrams(c.grams)}`;
      }
      return `- ${c.label}: ${formatGrams(c.grams)}`;
    });

  const base = getBaseDrink(baseDrink);
  const input = [
    `Drink${name ? `: ${name}` : ""}`,
    `Base: ${base.label}`,
    `Total weight: ${formatGrams(totalGrams(components))}`,
    "Ingredients:",
    ...lines,
  ]
    .join("\n")
    .slice(0, 8000);

  const result = await generateText({
    operation: "summarize",
    input,
    instructions: INSTRUCTIONS,
    maxOutputTokens: 200,
    idempotencyKey: makeIdempotencyKey("notes", user.id, input),
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, state: result.state, message: result.message }, { status: result.status });
  }
  return NextResponse.json({ ok: true, output: result.output });
}
