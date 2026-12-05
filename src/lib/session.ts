import "server-only";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth/server";

export type SessionUser = {
  id: string;
  name: string | null;
  email: string | null;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const { data } = await getAuth().getSession();
    const user = data?.user;
    if (!user?.id) return null;
    return {
      id: String(user.id),
      name: user.name ?? null,
      email: user.email ?? null,
    };
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/auth/sign-in");
  return user;
}
