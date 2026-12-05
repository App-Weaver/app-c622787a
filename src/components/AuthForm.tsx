"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import { btnPrimary, btnSecondary, card, input } from "./ui";

const AFTER_AUTH_PATH = "/drinks";

function errorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string" && error.message) {
    return error.message;
  }
  return fallback;
}

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState<"email" | "google" | null>(null);

  const isSignUp = mode === "sign-up";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setPending("email");
    try {
      if (isSignUp) {
        const { error } = await authClient.signUp.email({ name: name.trim() || email.split("@")[0], email, password });
        if (error) {
          setError(errorMessage(error, "Could not create your account."));
          return;
        }
        const { data } = await authClient.getSession();
        if (!data?.user) {
          setNotice("Account created. Check your email to verify your address if prompted, then sign in.");
          return;
        }
      } else {
        const { error } = await authClient.signIn.email({ email, password });
        if (error) {
          setError(errorMessage(error, "Invalid email or password."));
          return;
        }
      }
      router.push(AFTER_AUTH_PATH);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err, "Something went wrong. Please try again."));
    } finally {
      setPending(null);
    }
  }

  async function continueWithGoogle() {
    setError(null);
    setPending("google");
    try {
      const callbackURL = new URL(AFTER_AUTH_PATH, window.location.origin).toString();
      const { error } = await authClient.signIn.social({ provider: "google", callbackURL });
      if (error) {
        setError(errorMessage(error, "Google sign-in failed."));
        setPending(null);
      }
    } catch (err) {
      setError(errorMessage(err, "Google sign-in failed."));
      setPending(null);
    }
  }

  return (
    <div className={`${card} w-full max-w-md p-8`}>
      <h1 className="text-2xl font-semibold tracking-tight">{isSignUp ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-1 text-sm text-roast-600">
        {isSignUp ? "Start building your coffee recipe library." : "Sign in to your drink library."}
      </p>

      <button type="button" onClick={continueWithGoogle} disabled={pending !== null} className={`${btnSecondary} mt-6 w-full`}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
          <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.8-5.4 3.8-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12Z" />
        </svg>
        {pending === "google" ? "Redirecting…" : "Continue with Google"}
      </button>

      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wide text-roast-500">
        <span className="h-px flex-1 bg-roast-200" /> or <span className="h-px flex-1 bg-roast-200" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {isSignUp && (
          <label className="block text-sm font-medium">
            Name
            <input className={`${input} mt-1`} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
          </label>
        )}
        <label className="block text-sm font-medium">
          Email
          <input
            className={`${input} mt-1`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            className={`${input} mt-1`}
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isSignUp ? "new-password" : "current-password"}
          />
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {notice}
          </p>
        )}

        <button type="submit" disabled={pending !== null} className={`${btnPrimary} w-full`}>
          {pending === "email" ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-roast-600">
        {isSignUp ? "Already have an account? " : "New here? "}
        <Link href={isSignUp ? "/auth/sign-in" : "/auth/sign-up"} className="font-medium text-roast-700 underline">
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
