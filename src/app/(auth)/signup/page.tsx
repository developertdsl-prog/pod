import type { Metadata } from "next";
import { AuthCard } from "../_components/auth-card";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Sign up" };

/** Figma: Sign up, Sign up – errors. */
export default function SignupPage() {
  return (
    <AuthCard title="Create your account" subtitle="Start generating products in a few minutes">
      <SignupForm />
    </AuthCard>
  );
}
