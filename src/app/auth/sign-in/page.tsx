import { AuthForm } from "@/components/AuthForm";

export const metadata = { title: "Sign in · Brewprint" };

export default function SignInPage() {
  return <AuthForm mode="sign-in" />;
}
