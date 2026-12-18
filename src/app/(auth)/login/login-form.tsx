"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { AuthSwitch, isEmail } from "../_components/auth-card";

/**
 * States: default, wrong password. The email stays filled in after an error.
 * Demo rule until there is a backend: any valid email with a password of 8+ characters logs in.
 */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) return setErrors({ email: "Enter an email like you@example.com." });
    setLoading(true);
    // TODO(api): POST /auth/login and store the session.
    await new Promise((r) => setTimeout(r, 400));
    setLoading(false);
    if (password.length < 8) return setErrors({ password: "Wrong email or password. Try again or reset your password." });
    router.push("/dashboard");
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full flex-col items-center gap-5">
      <div className="flex w-full flex-col gap-4">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="type-14-bold text-teal-500 hover:text-teal-600">
            Forgot password?
          </Link>
        </div>
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Logging in…" : "Log in"}
      </Button>
      <AuthSwitch text="Don't have an account?" linkText="Sign up" href="/signup" />
    </form>
  );
}
