import type { Metadata } from "next";
import { ForgotPassword } from "./forgot-password";

export const metadata: Metadata = { title: "Reset password" };

/** Figma: Login – forgot password, Login – email sent. */
export default function ForgotPasswordPage() {
  return <ForgotPassword />;
}
