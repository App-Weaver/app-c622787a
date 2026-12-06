import "server-only";
import { createHash } from "node:crypto";

export type AiOperation = "summarize" | "rewrite" | "classify" | "extract";

export type AiFailureState = "disabled" | "quota_exceeded" | "rate_limited" | "busy" | "unavailable" | "error";

export type AiResult = { ok: true; output: string } | { ok: false; state: AiFailureState; status: number; message: string };

const MESSAGES: Record<AiFailureState, string> = {
  disabled: "AI features are disabled for this app.",
  quota_exceeded: "The AI usage quota has been reached. Try again later.",
  rate_limited: "Too many AI requests right now. Please wait a moment and try again.",
  busy: "The AI is handling other requests. Please try again in a few seconds.",
  unavailable: "The AI service is temporarily unavailable. Please try again later.",
  error: "Something went wrong generating text. Please try again.",
};

function failure(state: AiFailureState, status: number): AiResult {
  return { ok: false, state, status, message: MESSAGES[state] };
}

async function readErrorCode(res: Response): Promise<string | null> {
  try {
    const body: unknown = await res.json();
    if (body && typeof body === "object") {
      const value = (body as Record<string, unknown>).error ?? (body as Record<string, unknown>).code;
      if (typeof value === "string") return value;
      if (value && typeof value === "object" && typeof (value as Record<string, unknown>).code === "string") {
        return (value as Record<string, unknown>).code as string;
      }
    }
  } catch {
    // ignore unparsable bodies
  }
  return null;
}

export function makeIdempotencyKey(scope: string, ...parts: string[]): string {
  return `${scope}:${createHash("sha256").update(parts.join("\u0000")).digest("hex").slice(0, 48)}`;
}

export async function generateText(params: {
  operation: AiOperation;
  input: string;
  instructions?: string;
  maxOutputTokens?: number;
  idempotencyKey?: string;
}): Promise<AiResult> {
  const url = process.env.APP_GENERATOR_AI_URL;
  const token = process.env.APP_GENERATOR_AI_TOKEN;
  if (!url || !token) return failure("disabled", 403);

  const body: Record<string, unknown> = {
    operation: params.operation,
    input: params.input.slice(0, 8000),
  };
  if (params.instructions) body.instructions = params.instructions.slice(0, 400);
  if (params.maxOutputTokens) body.maxOutputTokens = Math.min(512, Math.max(16, Math.round(params.maxOutputTokens)));
  if (params.idempotencyKey && /^[A-Za-z0-9._:-]{1,256}$/.test(params.idempotencyKey)) {
    body.idempotencyKey = params.idempotencyKey;
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return failure("unavailable", 503);
  }

  if (res.ok) {
    try {
      const data: unknown = await res.json();
      const output = data && typeof data === "object" ? (data as Record<string, unknown>).output : undefined;
      if (typeof output !== "string") return failure("error", 502);
      return { ok: true, output: output.slice(0, 4000) };
    } catch {
      return failure("error", 502);
    }
  }

  const code = await readErrorCode(res);
  if (res.status === 403) return failure("disabled", 403);
  if (res.status === 429) {
    if (code === "rate_limited") return failure("rate_limited", 429);
    if (code === "concurrency_limited") return failure("busy", 429);
    return failure("quota_exceeded", 429);
  }
  if (res.status === 503) {
    if (code === "platform_quota_exceeded") return failure("quota_exceeded", 503);
    return failure("unavailable", 503);
  }
  return failure("error", 502);
}
