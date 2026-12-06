"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { saveDrinkAction } from "@/app/actions/drinks";
import {
  BASE_DRINKS,
  BASE_INGREDIENTS,
  BASE_INGREDIENT_TYPES,
  CUSTOM_TOPPING,
  TOPPINGS,
  VESSEL_OPTIONS,
  formatGrams,
  getBaseDrink,
  getTopping,
  syrupColor,
  toLayers,
  totalGrams,
  type BaseIngredientType,
  type DrinkComponent,
  type Vessel,
} from "@/lib/drinks/catalog";
import { AiNotes } from "./AiNotes";
import { CupVisual, LayerLegend } from "./CupVisual";
import { btnPrimary, btnSecondary, card, input } from "./ui";

export type BuilderSyrup = { id: string; name: string; color: string };

type Initial = { id?: string; name: string; baseDrink: string; vessel?: Vessel; components: DrinkComponent[] };

function baseComponents(key: string, prefix: string): DrinkComponent[] {
  return getBaseDrink(key).ingredients.map((ing, i) => ({
    id: `${prefix}-${i}`,
    type: ing.type,
    label: BASE_INGREDIENTS[ing.type].label,
    grams: ing.grams,
  }));
}

const SLIDER_MAX: Record<DrinkComponent["type"], number> = {
  espresso: 120,
  brewed_coffee: 500,
  cold_brew: 400,
  water: 400,
  milk: 400,
  ice: 250,
  milk_foam: 150,
  syrup: 80,
  topping: 60,
};

function swatch(c: DrinkComponent): string {
  if (c.type === "syrup") return c.color ?? syrupColor(c.syrupId ?? c.label);
  if (c.type === "topping") return (getTopping(c.toppingKey) ?? CUSTOM_TOPPING).color;
  return BASE_INGREDIENTS[c.type].color;
}

export function DrinkBuilder({ syrups, initial }: { syrups: BuilderSyrup[]; initial?: Initial }) {
  const router = useRouter();
  const counter = useRef(0);
  const nextId = () => `c${Date.now().toString(36)}${(counter.current++).toString(36)}`;

  const [baseDrink, setBaseDrink] = useState(initial?.baseDrink ?? BASE_DRINKS[0].key);
  const [components, setComponents] = useState<DrinkComponent[]>(
    initial?.components ?? baseComponents(BASE_DRINKS[0].key, "base"),
  );
  const [name, setName] = useState(initial?.name ?? "");
  const [vesselChoice, setVesselChoice] = useState<Vessel | null>(
    initial?.vessel && initial.vessel !== getBaseDrink(initial.baseDrink).vessel ? initial.vessel : null,
  );
  const [syrupChoice, setSyrupChoice] = useState(syrups[0]?.id ?? "");
  const [syrupGrams, setSyrupGrams] = useState(15);
  const [toppingChoice, setToppingChoice] = useState(TOPPINGS[0].key);
  const [customTopping, setCustomTopping] = useState("");
  const [toppingGrams, setToppingGrams] = useState(TOPPINGS[0].defaultGrams);
  const [ingredientChoice, setIngredientChoice] = useState<BaseIngredientType>("milk");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const base = getBaseDrink(baseDrink);
  const vessel = vesselChoice ?? base.vessel;
  const layers = useMemo(() => toLayers(components), [components]);
  const total = totalGrams(components);

  function selectBase(key: string) {
    setBaseDrink(key);
    setComponents((prev) => [
      ...baseComponents(key, nextId()),
      ...prev.filter((c) => c.type === "syrup" || c.type === "topping"),
    ]);
  }

  function setGrams(id: string, value: number) {
    const grams = Number.isFinite(value) ? Math.min(5000, Math.max(0, Math.round(value * 10) / 10)) : 0;
    setComponents((prev) => prev.map((c) => (c.id === id ? { ...c, grams } : c)));
  }

  function remove(id: string) {
    setComponents((prev) => prev.filter((c) => c.id !== id));
  }

  function addSyrup() {
    const syrup = syrups.find((s) => s.id === syrupChoice);
    if (!syrup || !(syrupGrams > 0)) return;
    setComponents((prev) => [
      ...prev,
      { id: nextId(), type: "syrup", label: syrup.name, grams: syrupGrams, syrupId: syrup.id, color: syrup.color },
    ]);
  }

  function addTopping() {
    if (toppingChoice === "custom") {
      const label = customTopping.trim().slice(0, 80);
      if (!label || !(toppingGrams > 0)) return;
      setComponents((prev) => [...prev, { id: nextId(), type: "topping", label, grams: toppingGrams, toppingKey: "custom" }]);
      setCustomTopping("");
      return;
    }
    const def = getTopping(toppingChoice);
    if (!def || !(toppingGrams > 0)) return;
    setComponents((prev) => [
      ...prev,
      { id: nextId(), type: "topping", label: def.label, grams: toppingGrams, toppingKey: def.key },
    ]);
  }

  function addIngredient() {
    const def = BASE_INGREDIENTS[ingredientChoice];
    setComponents((prev) => [...prev, { id: nextId(), type: def.type, label: def.label, grams: 30 }]);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("Give your drink a name before saving.");
      return;
    }
    setSaving(true);
    const result = await saveDrinkAction(initial?.id ?? null, { name, baseDrink, vessel, components });
    if (!result.ok) {
      setError(result.error);
      setSaving(false);
      return;
    }
    router.push(`/drinks/${result.id}`);
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <section className={`${card} p-5`}>
          <h2 className="font-semibold">1. Choose a base drink</h2>
          <p className="text-sm text-roast-600">Selecting a base loads its standard recipe. Your syrups and toppings stay.</p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {BASE_DRINKS.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => selectBase(d.key)}
                aria-pressed={d.key === baseDrink}
                className={`rounded-xl border p-3 text-left transition ${
                  d.key === baseDrink
                    ? "border-roast-600 bg-roast-100 ring-2 ring-roast-200"
                    : "border-roast-200 bg-white hover:bg-roast-50"
                }`}
              >
                <span className="block text-sm font-semibold">{d.label}</span>
                <span className="mt-0.5 block text-xs text-roast-600">{d.description}</span>
              </button>
            ))}
          </div>
        </section>

        <section className={`${card} p-5`}>
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">2. Dial in ingredients</h2>
            <span className="text-sm tabular-nums text-roast-600">Total {formatGrams(total)}</span>
          </div>
          {components.length === 0 && <p className="mt-3 text-sm text-roast-600">No ingredients yet. Add some below.</p>}
          <ul className="mt-4 space-y-3">
            {components.map((c) => (
              <li key={c.id} className="rounded-xl border border-roast-100 bg-roast-50/60 p-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 shrink-0 rounded-sm border border-black/10" style={{ background: swatch(c) }} />
                  <span className="flex-1 truncate text-sm font-medium">
                    {c.label}
                    {c.type === "syrup" && <span className="ml-1 text-xs font-normal text-roast-500">syrup</span>}
                    {c.type === "topping" && <span className="ml-1 text-xs font-normal text-roast-500">topping</span>}
                  </span>
                  <label className="flex items-center gap-1 text-sm">
                    <span className="sr-only">{c.label} grams</span>
                    <input
                      type="number"
                      min={0}
                      max={5000}
                      step={0.5}
                      value={c.grams}
                      onChange={(e) => setGrams(c.id, e.target.valueAsNumber)}
                      className="w-20 rounded-md border border-roast-200 bg-white px-2 py-1 text-right tabular-nums"
                    />
                    g
                  </label>
                  <button
                    type="button"
                    onClick={() => remove(c.id)}
                    className="rounded-md px-2 py-1 text-sm text-roast-500 hover:bg-roast-100 hover:text-red-700"
                    aria-label={`Remove ${c.label}`}
                  >
                    ✕
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.max(SLIDER_MAX[c.type], c.grams)}
                  step={c.type === "topping" || c.type === "syrup" ? 0.5 : 1}
                  value={c.grams}
                  onChange={(e) => setGrams(c.id, e.target.valueAsNumber)}
                  className="mt-2 w-full"
                  aria-label={`${c.label} weight in grams`}
                />
              </li>
            ))}
          </ul>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="space-y-2 rounded-xl border border-dashed border-roast-200 p-3">
              <h3 className="text-sm font-semibold">Add a custom syrup</h3>
              {syrups.length === 0 ? (
                <p className="text-xs text-roast-600">
                  No syrups yet.{" "}
                  <Link href="/syrups/new" className="font-medium underline">
                    Create one
                  </Link>
                  .
                </p>
              ) : (
                <>
                  <select className={input} value={syrupChoice} onChange={(e) => setSyrupChoice(e.target.value)} aria-label="Syrup">
                    {syrups.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={0.5}
                      step={0.5}
                      className={input}
                      value={syrupGrams}
                      onChange={(e) => setSyrupGrams(e.target.valueAsNumber)}
                      aria-label="Syrup grams"
                    />
                    <button type="button" onClick={addSyrup} className={`${btnSecondary} px-3`}>
                      Add
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="space-y-2 rounded-xl border border-dashed border-roast-200 p-3">
              <h3 className="text-sm font-semibold">Add a topping</h3>
              <select
                className={input}
                value={toppingChoice}
                onChange={(e) => {
                  setToppingChoice(e.target.value);
                  setToppingGrams(getTopping(e.target.value)?.defaultGrams ?? CUSTOM_TOPPING.defaultGrams);
                }}
                aria-label="Topping"
              >
                {TOPPINGS.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.label}
                  </option>
                ))}
                <option value="custom">Custom topping…</option>
              </select>
              {toppingChoice === "custom" && (
                <input
                  className={input}
                  placeholder="e.g. Sea salt flakes"
                  value={customTopping}
                  maxLength={80}
                  onChange={(e) => setCustomTopping(e.target.value)}
                  aria-label="Custom topping name"
                />
              )}
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  className={input}
                  value={toppingGrams}
                  onChange={(e) => setToppingGrams(e.target.valueAsNumber)}
                  aria-label="Topping grams"
                />
                <button type="button" onClick={addTopping} className={`${btnSecondary} px-3`}>
                  Add
                </button>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-dashed border-roast-200 p-3">
              <h3 className="text-sm font-semibold">Add an ingredient</h3>
              <select
                className={input}
                value={ingredientChoice}
                onChange={(e) => setIngredientChoice(e.target.value as BaseIngredientType)}
                aria-label="Ingredient"
              >
                {BASE_INGREDIENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {BASE_INGREDIENTS[t].label}
                  </option>
                ))}
              </select>
              <button type="button" onClick={addIngredient} className={`${btnSecondary} w-full px-3`}>
                Add 30 g
              </button>
            </div>
          </div>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <section className={`${card} p-5`}>
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">{base.label}</h2>
            <span className="text-2xl font-semibold tabular-nums" aria-live="polite">
              {formatGrams(total)}
            </span>
          </div>
          <CupVisual vessel={vessel} layers={layers} className="mx-auto mt-2 h-72 w-full" />
          <fieldset className="mt-3">
            <legend className="sr-only">Cup</legend>
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-roast-50 p-1">
              {VESSEL_OPTIONS.map((v) => (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => setVesselChoice(v.key === base.vessel ? null : v.key)}
                  aria-pressed={vessel === v.key}
                  title={v.key === base.vessel ? `${v.label} (default for ${base.label.toLowerCase()})` : v.label}
                  className={`rounded-md px-1 py-1.5 text-xs font-medium transition ${
                    vessel === v.key ? "bg-white text-roast-900 shadow-sm ring-1 ring-roast-200" : "text-roast-600 hover:text-roast-900"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-4">
            <LayerLegend layers={layers} />
          </div>
        </section>

        <form onSubmit={save} className={`${card} space-y-3 p-5`}>
          <label className="block text-sm font-medium">
            Drink name
            <input
              className={`${input} mt-1`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Saturday Maple Cortado"
              maxLength={80}
            />
          </label>
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <button type="submit" disabled={saving} className={`${btnPrimary} w-full`}>
            {saving ? "Saving…" : initial?.id ? "Save changes" : "Save Drink"}
          </button>
        </form>

        <AiNotes payload={{ name, baseDrink, components }} />
      </aside>
    </div>
  );
}
