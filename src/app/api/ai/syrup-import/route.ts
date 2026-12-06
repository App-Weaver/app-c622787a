import { NextResponse } from "next/server";
import { z } from "zod";
import { generateText, makeIdempotencyKey } from "@/lib/ai";
import { getSessionUser } from "@/lib/session";
import { parseSyrupDraft, SYRUP_IMPORT_INSTRUCTIONS } from "@/lib/syrup-import";

const requestSchema = z.object({
  text: z.string().trim().min(1).max(8000),
});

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
    return NextResponse.json(
      { ok: false, state: "error", message: "Paste a recipe of up to 8,000 characters." },
      { status: 400 },
    );
  }

  const { text } = parsed.data;
  const result = await generateText({
    operation: "extract",
    input: text,
    instructions: SYRUP_IMPORT_INSTRUCTIONS,
    maxOutputTokens: 512,
    idempotencyKey: makeIdempotencyKey("syrup-import", user.id, text),
  });
  if (!result.ok) {
    return NextResponse.json({ ok: false, state: result.state, message: result.message }, { status: result.status });
  }

  const syrup = parseSyrupDraft(result.output);
  if (!syrup) {
    return NextResponse.json(
      {
        ok: false,
        state: "unparsable",
        message: "We couldn't find a syrup recipe in that text. Try pasting just the ingredients and steps.",
      },
      { status: 422 },
    );
  }
  return NextResponse.json({ ok: true, syrup });
}
