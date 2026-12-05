import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getSessionUser()) redirect("/drinks");
  return (
    <div className="flex flex-1 flex-col items-center px-4 py-10">
      <Logo />
      <div className="mt-8 flex w-full justify-center">{children}</div>
    </div>
  );
}
