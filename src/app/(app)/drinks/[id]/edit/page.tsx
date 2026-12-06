import Link from "next/link";
import { notFound } from "next/navigation";
import { DrinkBuilder } from "@/components/DrinkBuilder";
import { getDrink } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { uuidSchema } from "@/lib/validation";

export default async function EditDrinkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();
  const user = await requireUser();
  const result = await getDrink(user.id, id);
  if (!result) notFound();
  const { drink, syrups } = result;
  return (
    <div>
      <Link href={`/drinks/${drink.id}`} className="text-sm text-roast-600 hover:underline">
        ← Back to drink
      </Link>
      <h1 className="mt-2 mb-6 text-3xl font-semibold tracking-tight">Edit “{drink.name}”</h1>
      <DrinkBuilder
        syrups={syrups.map((s) => ({ id: s.id, name: s.name, color: s.color }))}
        initial={{ id: drink.id, name: drink.name, baseDrink: drink.baseDrink, vessel: drink.vessel, components: drink.components }}
      />
    </div>
  );
}
