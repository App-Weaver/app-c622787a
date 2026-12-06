import { DrinkBuilder } from "@/components/DrinkBuilder";
import { listSyrups } from "@/lib/data";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Drink Builder · Brewprint" };

export default async function BuilderPage() {
  const user = await requireUser();
  const syrups = await listSyrups(user.id);
  return (
    <div>
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Drink Builder</h1>
      <DrinkBuilder syrups={syrups.map((s) => ({ id: s.id, name: s.name, color: s.color }))} />
    </div>
  );
}
