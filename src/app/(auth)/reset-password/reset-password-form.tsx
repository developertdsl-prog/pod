"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

export function ResetPasswordForm() {
  const router = useRouter();
  const toast = useToast();
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [errors, setErrors] = useState<{ password?: string; repeat?: string }>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (password.length < 8) next.password = "Use at least 8 characters.";
    else if (repeat !== password) next.repeat = "The passwords don’t match.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    // TODO(api): POST /auth/password-reset/confirm { token from the email link, password }.
    await new Promise((r) => setTimeout(r, 400));
    toast("Password changed");
    router.push("/dashboard");
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full flex-col items-center gap-5">
      <div className="flex w-full flex-col gap-4">
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <Input
          label="Repeat new password"
          type="password"
          autoComplete="new-password"
          value={repeat}
          onChange={(e) => setRepeat(e.target.value)}
          error={errors.repeat}
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Saving…" : "Save and log in"}
      </Button>
    </form>
  );
}
