"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { AuthSwitch, isEmail } from "../_components/auth-card";

// Demo: this address already has an account (Figma: Sign up – errors).
const TAKEN_EMAILS = ["alex@funnycases.com"];

/** States: default, errors. Errors go under the field and what the user typed stays. */
export function SignupForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Enter your name.";
    if (!isEmail(form.email)) next.email = "Enter an email like you@example.com.";
    else if (TAKEN_EMAILS.includes(form.email.trim().toLowerCase())) next.email = "This email already has an account. Log in instead.";
    if (form.password.length < 8) next.password = "Use at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    // TODO(api): POST /auth/signup.
    await new Promise((r) => setTimeout(r, 400));
    router.push("/dashboard?state=new-user");
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full flex-col items-center gap-5">
      <div className="flex w-full flex-col gap-4">
        <Input label="Name" autoComplete="name" placeholder="Your name" value={form.name} onChange={set("name")} error={errors.name} />
        <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set("email")} error={errors.email} />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating account…" : "Create account"}
      </Button>
      <AuthSwitch text="Already have an account?" linkText="Log in" href="/login" />
    </form>
  );
}
