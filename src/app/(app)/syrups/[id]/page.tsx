import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/DeleteButton";
import { SyrupForm } from "@/components/SyrupForm";
import { btnSecondary } from "@/components/ui";
import { getSyrup } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { uuidSchema } from "@/lib/validation";

export default async function EditSyrupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();
  const user = await requireUser();
  const syrup = await getSyrup(user.id, id);
  if (!syrup) notFound();
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/syrups" className="text-sm text-roast-600 hover:underline">
        ← My Syrups
      </Link>
      <div className="mt-2 mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{syrup.name}</h1>
          <p className="text-sm text-roast-600">Changes apply to every saved drink that uses this syrup.</p>
        </div>
        <div className="flex items-start gap-2">
          <Link href={`/syrups/${syrup.id}/remix`} className={btnSecondary}>
            Remix
          </Link>
          <DeleteButton kind="syrup" id={syrup.id} name={syrup.name} redirectTo="/syrups" />
        </div>
      </div>
      <SyrupForm initial={syrup} />
    </div>
  );
}
