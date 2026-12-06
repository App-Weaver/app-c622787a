import Link from "next/link";
import { SyrupImport } from "@/components/SyrupImport";

export const metadata = { title: "AI syrup import · Brewprint" };

export default function ImportSyrupPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/syrups" className="text-sm text-roast-600 hover:underline">
        ← My Syrups
      </Link>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">AI syrup import</h1>
      <p className="mt-1 mb-6 text-sm text-roast-600">
        Paste any syrup recipe and AI will reformat it into ingredients in grams and numbered steps. Nothing is saved
        until you review it and click save.
      </p>
      <SyrupImport />
    </div>
  );
}
