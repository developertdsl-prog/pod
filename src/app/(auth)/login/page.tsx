import type { Metadata } from "next";
import { AuthCard } from "../_components/auth-card";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

/** Figma: Login, Login – wrong password. */
export default function LoginPage() {
  return (
    <AuthCard title="Welcome back" subtitle="Log in to create and publish your products">
      <LoginForm />
    </AuthCard>
  );
}
