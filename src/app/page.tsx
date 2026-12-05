import Link from "next/link";
import { redirect } from "next/navigation";
import { CupVisual } from "@/components/CupVisual";
import { Logo } from "@/components/Logo";
import { btnPrimary, btnSecondary } from "@/components/ui";
import { getSessionUser } from "@/lib/session";
import { toLayers, type DrinkComponent } from "@/lib/drinks/catalog";

export const dynamic = "force-dynamic";

const DEMO: { vessel: "glass" | "cup" | "mug"; name: string; components: DrinkComponent[] }[] = [
  {
    vessel: "glass",
    name: "Vanilla iced latte",
    components: [
      { id: "a", type: "espresso", label: "Espresso", grams: 36 },
      { id: "b", type: "milk", label: "Milk", grams: 180 },
      { id: "c", type: "syrup", label: "Vanilla bean syrup", grams: 20, syrupId: "11111111-1111-4111-8111-111111111111" },
      { id: "d", type: "topping", label: "Cold foam", grams: 30, toppingKey: "cold_foam" },
    ],
  },
  {
    vessel: "cup",
    name: "Cinnamon cappuccino",
    components: [
      { id: "a", type: "espresso", label: "Espresso", grams: 36 },
      { id: "b", type: "milk", label: "Milk", grams: 90 },
      { id: "c", type: "milk_foam", label: "Milk foam", grams: 60 },
      { id: "d", type: "topping", label: "Cinnamon", grams: 4, toppingKey: "cinnamon" },
    ],
  },
  {
    vessel: "mug",
    name: "Maple americano",
    components: [
      { id: "a", type: "espresso", label: "Espresso", grams: 36 },
      { id: "b", type: "water", label: "Water", grams: 200 },
      { id: "c", type: "syrup", label: "Maple syrup", grams: 18, syrupId: "x" },
    ],
  },
];

export default async function Home() {
  if (await getSessionUser()) redirect("/drinks");

  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <Logo />
        <Link href="/auth/sign-in" className="text-sm font-medium text-roast-700 hover:underline">
          Sign in
        </Link>
      </header>
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-12 lg:grid-cols-2">
        <section>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Design your perfect coffee, gram by gram.</h1>
          <p className="mt-4 max-w-xl text-lg text-roast-600">
            Save your homemade syrup recipes, start from classic base drinks, dial in every ingredient, and watch each
            layer settle into the cup in true proportion.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/auth/sign-up" className={btnPrimary}>
              Get started
            </Link>
            <Link href="/auth/sign-in" className={btnSecondary}>
              I have an account
            </Link>
          </div>
        </section>
        <section className="grid grid-cols-3 gap-4" aria-label="Example drinks">
          {DEMO.map((d) => (
            <figure key={d.name} className="rounded-2xl border border-roast-200 bg-white p-3 text-center shadow-sm">
              <CupVisual vessel={d.vessel} layers={toLayers(d.components)} className="mx-auto h-40 w-full" />
              <figcaption className="mt-2 text-xs font-medium text-roast-700">{d.name}</figcaption>
            </figure>
          ))}
        </section>
      </main>
    </div>
  );
}
