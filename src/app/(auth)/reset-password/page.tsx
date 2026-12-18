import type { Metadata } from "next";
import { AuthCard } from "../_components/auth-card";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Set a new password" };

/** Figma: Login – set a new password. Opens from the link in the reset email. */
export default function ResetPasswordPage() {
  return (
    <AuthCard title="Set a new password" subtitle="Use at least 8 characters">
      <ResetPasswordForm />
    </AuthCard>
  );
}
