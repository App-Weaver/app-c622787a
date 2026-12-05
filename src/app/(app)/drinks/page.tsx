import Link from "next/link";
import { DrinkCard } from "@/components/DrinkCard";
import { btnPrimary } from "@/components/ui";
import { listDrinks } from "@/lib/data";
import { requireUser } from "@/lib/session";

export const metadata = { title: "My Drinks · Brewprint" };

export default async function DrinksPage() {
  const user = await requireUser();
  const drinks = await listDrinks(user.id);
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">My Drinks</h1>
          <p className="text-sm text-roast-600">
            {drinks.length} saved {drinks.length === 1 ? "creation" : "creations"}
          </p>
        </div>
        <Link href="/builder" className={btnPrimary}>
          + New drink
        </Link>
      </div>
      {drinks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-roast-300 bg-white p-12 text-center">
          <p className="font-medium">No drinks saved yet.</p>
          <p className="mt-1 text-sm text-roast-600">Head to the Drink Builder to craft your first recipe.</p>
          <Link href="/builder" className={`${btnPrimary} mt-4`}>
            Open Drink Builder
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {drinks.map((d) => (
            <DrinkCard key={d.id} drink={d} />
          ))}
        </div>
      )}
    </div>
  );
}
