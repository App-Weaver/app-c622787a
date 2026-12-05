"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteDrinkAction } from "@/app/actions/drinks";
import { deleteSyrupAction } from "@/app/actions/syrups";
import { btnDanger } from "./ui";

export function DeleteButton({
  kind,
  id,
  name,
  redirectTo,
}: {
  kind: "drink" | "syrup";
  id: string;
  name: string;
  redirectTo: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    const extra = kind === "syrup" ? " Drinks that use it will keep the amount but mark the syrup as deleted." : "";
    if (!window.confirm(`Delete "${name}"?${extra}`)) return;
    setPending(true);
    setError(null);
    const result = kind === "drink" ? await deleteDrinkAction(id) : await deleteSyrupAction(id);
    if (!result.ok) {
      setError(result.error);
      setPending(false);
      return;
    }
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button type="button" onClick={onClick} disabled={pending} className={btnDanger}>
        {pending ? "Deleting…" : `Delete ${kind}`}
      </button>
      {error && <span className="text-xs text-red-700">{error}</span>}
    </span>
  );
}
