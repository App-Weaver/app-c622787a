import Link from "next/link";
import { CupVisual } from "./CupVisual";
import { formatGrams, getBaseDrink, toLayers, totalGrams } from "@/lib/drinks/catalog";
import type { Drink } from "@/lib/data";

export function DrinkCard({ drink }: { drink: Drink }) {
  const base = getBaseDrink(drink.baseDrink);
  return (
    <Link
      href={`/drinks/${drink.id}`}
      className="group flex flex-col rounded-2xl border border-roast-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="rounded-xl bg-gradient-to-b from-roast-50 to-roast-100 p-2">
        <CupVisual vessel={drink.vessel} layers={toLayers(drink.components)} className="mx-auto h-40 w-full" />
      </div>
      <h2 className="mt-3 truncate font-semibold group-hover:underline">{drink.name}</h2>
      <div className="mt-1 flex items-center justify-between text-sm text-roast-600">
        <span>{base.label}</span>
        <span className="font-medium tabular-nums text-roast-900">{formatGrams(totalGrams(drink.components))}</span>
      </div>
    </Link>
  );
}
