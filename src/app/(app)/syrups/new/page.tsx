import Link from "next/link";
import { SyrupForm } from "@/components/SyrupForm";

export const metadata = { title: "New syrup · Brewprint" };

export default function NewSyrupPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/syrups" className="text-sm text-roast-600 hover:underline">
        ← My Syrups
      </Link>
      <h1 className="mt-2 mb-6 text-3xl font-semibold tracking-tight">New syrup</h1>
      <SyrupForm />
    </div>
  );
}
