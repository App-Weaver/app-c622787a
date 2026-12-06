import Link from "next/link";
import { SparklesIcon } from "@/components/SparklesIcon";
import { btnPrimary, btnSecondary } from "@/components/ui";
import { listSyrups } from "@/lib/data";
import { formatGrams } from "@/lib/drinks/catalog";
import { requireUser } from "@/lib/session";

export const metadata = { title: "My Syrups · Brewprint" };

export default async function SyrupsPage() {
  const user = await requireUser();
  const syrups = await listSyrups(user.id);
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">My Syrups</h1>
          <p className="text-sm text-roast-600">Your personal ingredient database of homemade syrups.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/syrups/new" className={btnPrimary}>
            + New syrup
          </Link>
          <Link href="/syrups/import" className={btnSecondary} aria-label="Import a syrup recipe with AI">
            <SparklesIcon className="h-4 w-4 text-amber-600" />
            Import
          </Link>
        </div>
      </div>
      {syrups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-roast-300 bg-white p-12 text-center">
          <p className="font-medium">No syrups yet.</p>
          <p className="mt-1 text-sm text-roast-600">Save a recipe like vanilla bean or brown sugar cinnamon to use in drinks.</p>
          <Link href="/syrups/new" className={`${btnPrimary} mt-4`}>
            Create a syrup
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {syrups.map((s) => (
            <Link
              key={s.id}
              href={`/syrups/${s.id}`}
              className="group rounded-2xl border border-roast-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <span className="h-8 w-8 rounded-full border border-black/10" style={{ background: s.color }} />
                <h2 className="font-semibold group-hover:underline">{s.name}</h2>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-roast-600">
                {s.ingredients.map((i) => `${i.name} ${formatGrams(i.grams)}`).join(" · ")}
              </p>
              <p className="mt-2 text-xs text-roast-500">
                {s.steps.length} {s.steps.length === 1 ? "step" : "steps"}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
