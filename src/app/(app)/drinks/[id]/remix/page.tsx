import Link from "next/link";
import { notFound } from "next/navigation";
import { DrinkBuilder } from "@/components/DrinkBuilder";
import { getDrink } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { uuidSchema } from "@/lib/validation";

export default async function RemixDrinkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();
  const user = await requireUser();
  const result = await getDrink(user.id, id);
  if (!result) notFound();
  const { drink, syrups } = result;
  const liveSyrupIds = new Set(syrups.map((s) => s.id));
  const components = drink.components.filter(
    (c) => c.type !== "syrup" || !c.syrupId || liveSyrupIds.has(c.syrupId),
  );
  const name = `${drink.name} remix`.slice(0, 80);
  return (
    <div>
      <Link href={`/drinks/${drink.id}`} className="text-sm text-roast-600 hover:underline">
        ← Back to {drink.name}
      </Link>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Remix “{drink.name}”</h1>
      <p className="mt-1 mb-6 text-sm text-roast-600">
        Tweak anything below and save it as a new drink. The original stays unchanged.
      </p>
      <DrinkBuilder
        syrups={syrups.map((s) => ({ id: s.id, name: s.name, color: s.color }))}
        initial={{ name, baseDrink: drink.baseDrink, vessel: drink.vessel, components }}
      />
    </div>
  );
}
