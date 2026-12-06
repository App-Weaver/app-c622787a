"use client";

import { useState } from "react";
import { SparklesIcon } from "./SparklesIcon";
import { SyrupForm, type SyrupFormValue } from "./SyrupForm";
import { btnPrimary, btnSecondary, card, input } from "./ui";

const MAX_CHARS = 8000;
const BLOCKING_STATES = new Set(["disabled", "quota_exceeded"]);

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "review"; draft: SyrupFormValue; version: number }
  | { kind: "error"; state: string; message: string };

function toDraft(value: unknown): SyrupFormValue | null {
  if (!value || typeof value !== "object") return null;
  const obj = value as Record<string, unknown>;
  if (typeof obj.name !== "string" || !Array.isArray(obj.ingredients) || !Array.isArray(obj.steps)) return null;
  const ingredients = obj.ingredients
    .filter((i): i is { name: unknown; grams: unknown } => !!i && typeof i === "object")
    .map((i) => ({ name: String(i.name ?? ""), grams: Number(i.grams) || 0 }));
  const steps = obj.steps.map((s) => String(s ?? ""));
  return { name: obj.name, ingredients, steps };
}

export function SyrupImport() {
  const [text, setText] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [version, setVersion] = useState(0);
  const blocked = state.kind === "error" && BLOCKING_STATES.has(state.state);

  async function runImport(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/ai/syrup-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.slice(0, MAX_CHARS) }),
      });
      const data: unknown = await res.json().catch(() => null);
      const obj = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
      const draft = res.ok ? toDraft(obj.syrup) : null;
      if (draft) {
        const next = version + 1;
        setVersion(next);
        setState({ kind: "review", draft, version: next });
        return;
      }
      setState({
        kind: "error",
        state: typeof obj.state === "string" ? obj.state : "error",
        message: typeof obj.message === "string" ? obj.message : "Could not import that recipe.",
      });
    } catch {
      setState({ kind: "error", state: "error", message: "Network error. Please try again." });
    }
  }

  if (state.kind === "review") {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p>AI filled in these values. Double-check names, grams and steps, then save when ready.</p>
          <button type="button" onClick={() => setState({ kind: "idle" })} className={`${btnSecondary} px-3 py-1.5`}>
            Back to pasted text
          </button>
        </div>
        <SyrupForm key={state.version} initial={state.draft} />
      </div>
    );
  }

  return (
    <form onSubmit={runImport} className={`${card} space-y-4 p-5`}>
      <div>
        <label htmlFor="recipe-text" className="text-sm font-semibold">
          Paste a syrup recipe
        </label>
        <p className="text-xs text-roast-600">
          From a website, note or message. Cups, spoons and ounces are converted to grams.
        </p>
      </div>
      <textarea
        id="recipe-text"
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
        maxLength={MAX_CHARS}
        rows={12}
        placeholder={"Brown sugar cinnamon syrup\n1 cup brown sugar\n1 cup water\n2 cinnamon sticks\n\nSimmer everything for 10 minutes, then cool and strain."}
        className={`${input} font-mono text-xs leading-relaxed`}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-roast-500">
          {text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters
        </span>
        <button
          type="submit"
          disabled={state.kind === "loading" || blocked || !text.trim()}
          className={btnPrimary}
        >
          <SparklesIcon className="h-4 w-4" />
          {state.kind === "loading" ? "Reading recipe…" : "Import with AI"}
        </button>
      </div>
      {state.kind === "error" && (
        <p
          role="status"
          className={`rounded-lg px-3 py-2 text-sm ${blocked ? "bg-stone-100 text-stone-700" : "bg-amber-50 text-amber-800"}`}
        >
          {blocked && (
            <span className="font-medium">{state.state === "disabled" ? "AI import unavailable. " : "Quota reached. "}</span>
          )}
          {state.message}
          {blocked && " You can still add a syrup manually."}
        </p>
      )}
    </form>
  );
}
