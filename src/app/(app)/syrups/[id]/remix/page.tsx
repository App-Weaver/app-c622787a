import Link from "next/link";
import { notFound } from "next/navigation";
import { SyrupForm } from "@/components/SyrupForm";
import { getSyrup } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { uuidSchema } from "@/lib/validation";

export default async function RemixSyrupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();
  const user = await requireUser();
  const syrup = await getSyrup(user.id, id);
  if (!syrup) notFound();
  return (
    <div className="mx-auto max-w-2xl">
      <Link href={`/syrups/${syrup.id}`} className="text-sm text-roast-600 hover:underline">
        ← Back to {syrup.name}
      </Link>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Remix “{syrup.name}”</h1>
      <p className="mt-1 mb-6 text-sm text-roast-600">
        Adjust the recipe and save it as a new syrup. The original and drinks using it stay unchanged.
      </p>
      <SyrupForm
        initial={{
          name: `${syrup.name} remix`.slice(0, 80),
          color: syrup.color,
          ingredients: syrup.ingredients,
          steps: syrup.steps,
        }}
      />
    </div>
  );
}
