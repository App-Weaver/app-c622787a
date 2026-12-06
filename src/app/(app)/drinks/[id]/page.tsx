import Link from "next/link";
import { notFound } from "next/navigation";
import { AiNotes } from "@/components/AiNotes";
import { CupVisual, LayerLegend } from "@/components/CupVisual";
import { DeleteButton } from "@/components/DeleteButton";
import { btnPrimary, btnSecondary, card } from "@/components/ui";
import { getDrink } from "@/lib/data";
import { formatGrams, getBaseDrink, toLayers, totalGrams } from "@/lib/drinks/catalog";
import { requireUser } from "@/lib/session";
import { uuidSchema } from "@/lib/validation";

export default async function DrinkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();
  const user = await requireUser();
  const result = await getDrink(user.id, id);
  if (!result) notFound();
  const { drink, syrups } = result;
  const base = getBaseDrink(drink.baseDrink);
  const layers = toLayers(drink.components);
  const usedSyrupIds = new Set(drink.components.filter((c) => c.type === "syrup").map((c) => c.syrupId));
  const usedSyrups = syrups.filter((s) => usedSyrupIds.has(s.id));

  return (
    <div>
      <Link href="/drinks" className="text-sm text-roast-600 hover:underline">
        ← My Drinks
      </Link>
      <div className="mt-2 mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{drink.name}</h1>
          <p className="text-sm text-roast-600">
            {base.label} · {formatGrams(totalGrams(drink.components))}
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Link href={`/drinks/${drink.id}/edit`} className={btnPrimary}>
            Edit in builder
          </Link>
          <Link href={`/drinks/${drink.id}/remix`} className={btnSecondary}>
            Remix
          </Link>
          <DeleteButton kind="drink" id={drink.id} name={drink.name} redirectTo="/drinks" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <section className={`${card} p-5`}>
          <CupVisual vessel={drink.vessel} layers={layers} className="mx-auto h-80 w-full" />
          <div className="mt-4">
            <LayerLegend layers={layers} />
          </div>
        </section>
        <div className="space-y-6">
          <section className={`${card} p-5`}>
            <h2 className="font-semibold">Recipe</h2>
            <table className="mt-3 w-full text-sm">
              <tbody>
                {drink.components.map((c) => (
                  <tr key={c.id} className="border-b border-roast-100 last:border-0">
                    <td className="py-2">{c.label}</td>
                    <td className="py-2 text-xs text-roast-500">{c.type === "syrup" || c.type === "topping" ? c.type : "base"}</td>
                    <td className="py-2 text-right tabular-nums">{formatGrams(c.grams)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          {usedSyrups.length > 0 && (
            <section className={`${card} p-5`}>
              <h2 className="font-semibold">Syrups in this drink</h2>
              <p className="text-xs text-roast-600">Always shows the latest version of each syrup recipe.</p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {usedSyrups.map((s) => (
                  <div key={s.id} className="rounded-xl bg-roast-50 p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{s.name}</h3>
                      <Link href={`/syrups/${s.id}`} className="text-xs text-roast-600 underline">
                        Edit syrup
                      </Link>
                    </div>
                    <ul className="mt-2 text-sm">
                      {s.ingredients.map((i, idx) => (
                        <li key={idx} className="flex justify-between">
                          <span>{i.name}</span>
                          <span className="tabular-nums">{formatGrams(i.grams)}</span>
                        </li>
                      ))}
                    </ul>
                    <ol className="mt-2 list-decimal pl-5 text-sm text-roast-700">
                      {s.steps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </section>
          )}
          <AiNotes payload={{ name: drink.name, baseDrink: drink.baseDrink, components: drink.components }} />
        </div>
      </div>
    </div>
  );
}
