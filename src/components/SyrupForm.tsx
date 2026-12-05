"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { saveSyrupAction } from "@/app/actions/syrups";
import { formatGrams } from "@/lib/drinks/catalog";
import { btnPrimary, btnSecondary, card, input } from "./ui";

type Row = { key: string; name: string; grams: number };
type Step = { key: string; text: string };

export type SyrupFormValue = { id?: string; name: string; ingredients: { name: string; grams: number }[]; steps: string[] };

export function SyrupForm({ initial }: { initial?: SyrupFormValue }) {
  const router = useRouter();
  const counter = useRef(0);
  const key = () => `k${counter.current++}`;

  const [name, setName] = useState(initial?.name ?? "");
  const [rows, setRows] = useState<Row[]>(
    initial?.ingredients.map((i, idx) => ({ key: `i${idx}`, ...i })) ?? [
      { key: "i0", name: "Sugar", grams: 200 },
      { key: "i1", name: "Water", grams: 200 },
    ],
  );
  const [steps, setSteps] = useState<Step[]>(
    initial?.steps.map((text, idx) => ({ key: `s${idx}`, text })) ?? [{ key: "s0", text: "" }],
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const total = Math.round(rows.reduce((s, r) => s + (Number.isFinite(r.grams) ? r.grams : 0), 0) * 10) / 10;

  function moveStep(index: number, dir: -1 | 1) {
    setSteps((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const result = await saveSyrupAction(initial?.id ?? null, {
      name,
      ingredients: rows.map((r) => ({ name: r.name, grams: r.grams })),
      steps: steps.map((s) => s.text).filter((t) => t.trim()),
    });
    if (!result.ok) {
      setError(result.error);
      setSaving(false);
      return;
    }
    router.push("/syrups");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className={`${card} p-5`}>
        <label className="block text-sm font-medium">
          Syrup name
          <input
            className={`${input} mt-1`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Brown butter maple"
            required
            maxLength={80}
          />
        </label>
      </section>

      <section className={`${card} p-5`}>
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">Ingredients</h2>
          <span className="text-sm tabular-nums text-roast-600">Batch total {formatGrams(total)}</span>
        </div>
        <ul className="mt-3 space-y-2">
          {rows.map((row, idx) => (
            <li key={row.key} className="flex gap-2">
              <input
                className={input}
                value={row.name}
                placeholder="Ingredient"
                maxLength={80}
                aria-label={`Ingredient ${idx + 1} name`}
                onChange={(e) => setRows((p) => p.map((r) => (r.key === row.key ? { ...r, name: e.target.value } : r)))}
              />
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={0.1}
                  step={0.1}
                  className={`${input} w-28 text-right tabular-nums`}
                  value={Number.isFinite(row.grams) ? row.grams : ""}
                  aria-label={`Ingredient ${idx + 1} grams`}
                  onChange={(e) =>
                    setRows((p) => p.map((r) => (r.key === row.key ? { ...r, grams: e.target.valueAsNumber } : r)))
                  }
                />
                <span className="text-sm text-roast-600">g</span>
              </div>
              <button
                type="button"
                className="rounded-md px-2 text-roast-500 hover:bg-roast-100 hover:text-red-700 disabled:opacity-30"
                onClick={() => setRows((p) => p.filter((r) => r.key !== row.key))}
                disabled={rows.length === 1}
                aria-label={`Remove ingredient ${idx + 1}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={`${btnSecondary} mt-3`}
          onClick={() => setRows((p) => [...p, { key: key(), name: "", grams: 10 }])}
          disabled={rows.length >= 30}
        >
          + Add ingredient
        </button>
      </section>

      <section className={`${card} p-5`}>
        <h2 className="font-semibold">Preparation steps</h2>
        <ol className="mt-3 space-y-2">
          {steps.map((step, idx) => (
            <li key={step.key} className="flex items-start gap-2">
              <span className="mt-2 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-roast-700 text-xs font-semibold text-white">
                {idx + 1}
              </span>
              <textarea
                className={`${input} min-h-[44px]`}
                rows={2}
                value={step.text}
                maxLength={500}
                placeholder="Describe this step"
                aria-label={`Step ${idx + 1}`}
                onChange={(e) => setSteps((p) => p.map((s) => (s.key === step.key ? { ...s, text: e.target.value } : s)))}
              />
              <div className="flex flex-col">
                <button type="button" className="px-2 text-roast-500 hover:text-roast-900 disabled:opacity-30" onClick={() => moveStep(idx, -1)} disabled={idx === 0} aria-label={`Move step ${idx + 1} up`}>
                  ▲
                </button>
                <button type="button" className="px-2 text-roast-500 hover:text-roast-900 disabled:opacity-30" onClick={() => moveStep(idx, 1)} disabled={idx === steps.length - 1} aria-label={`Move step ${idx + 1} down`}>
                  ▼
                </button>
              </div>
              <button
                type="button"
                className="mt-2 rounded-md px-2 text-roast-500 hover:bg-roast-100 hover:text-red-700 disabled:opacity-30"
                onClick={() => setSteps((p) => p.filter((s) => s.key !== step.key))}
                disabled={steps.length === 1}
                aria-label={`Remove step ${idx + 1}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ol>
        <button
          type="button"
          className={`${btnSecondary} mt-3`}
          onClick={() => setSteps((p) => [...p, { key: key(), text: "" }])}
          disabled={steps.length >= 30}
        >
          + Add step
        </button>
      </section>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" className={btnPrimary} disabled={saving}>
          {saving ? "Saving…" : initial?.id ? "Save changes" : "Save syrup"}
        </button>
        <button type="button" className={btnSecondary} onClick={() => router.back()}>
          Cancel
        </button>
      </div>
    </form>
  );
}
