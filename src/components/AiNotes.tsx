"use client";

import { useState } from "react";
import type { DrinkComponent } from "@/lib/drinks/catalog";
import { btnSecondary } from "./ui";

type Payload = { name?: string; baseDrink: string; components: DrinkComponent[] };

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; output: string }
  | { kind: "error"; state: string; message: string };

const BLOCKING_STATES = new Set(["disabled", "quota_exceeded"]);

export function AiNotes({ payload }: { payload: Payload }) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const blocked = state.kind === "error" && BLOCKING_STATES.has(state.state);
  const empty = payload.components.every((c) => !(c.grams > 0));

  async function generate() {
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/ai/tasting-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: payload.name?.slice(0, 80) || undefined,
          baseDrink: payload.baseDrink,
          components: payload.components.filter((c) => c.grams > 0),
        }),
      });
      const data: unknown = await res.json().catch(() => null);
      const obj = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
      if (res.ok && typeof obj.output === "string") {
        setState({ kind: "done", output: obj.output });
        return;
      }
      setState({
        kind: "error",
        state: typeof obj.state === "string" ? obj.state : "error",
        message: typeof obj.message === "string" ? obj.message : "Could not generate tasting notes.",
      });
    } catch {
      setState({ kind: "error", state: "error", message: "Network error. Please try again." });
    }
  }

  return (
    <div className="rounded-xl border border-roast-200 bg-roast-50 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">AI tasting notes</h3>
          <p className="text-xs text-roast-600">A quick flavor profile based on your recipe.</p>
        </div>
        <button
          type="button"
          onClick={generate}
          disabled={state.kind === "loading" || blocked || empty}
          className={`${btnSecondary} shrink-0 px-3 py-1.5`}
        >
          {state.kind === "loading" ? "Thinking…" : state.kind === "done" ? "Regenerate" : "Generate"}
        </button>
      </div>
      {state.kind === "done" && <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-roast-900">{state.output}</p>}
      {state.kind === "error" && (
        <p
          role="status"
          className={`mt-3 rounded-lg px-3 py-2 text-sm ${
            blocked ? "bg-stone-100 text-stone-700" : "bg-amber-50 text-amber-800"
          }`}
        >
          {blocked && <span className="font-medium">{state.state === "disabled" ? "AI unavailable. " : "Quota reached. "}</span>}
          {state.message}
        </p>
      )}
    </div>
  );
}
