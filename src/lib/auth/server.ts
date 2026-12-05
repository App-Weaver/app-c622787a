import "server-only";
import { createNeonAuth, type NeonAuth } from "@neondatabase/auth/next/server";

let instance: NeonAuth | null = null;

export function getAuth(): NeonAuth {
  if (!instance) {
    const baseUrl = process.env.NEON_AUTH_BASE_URL;
    const secret = process.env.NEON_AUTH_COOKIE_SECRET;
    if (!baseUrl || !secret) {
      throw new Error("Neon Auth is not configured.");
    }
    instance = createNeonAuth({
      baseUrl,
      cookies: { secret },
      logLevel: "warn",
    });
  }
  return instance;
}
