"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { AuthCard, AuthSwitch, isEmail } from "../_components/auth-card";

export function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [sentTo, setSentTo] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function send() {
    setLoading(true);
    // TODO(api): POST /auth/password-reset { email }. The link works for 1 hour.
    await new Promise((r) => setTimeout(r, 400));
    setLoading(false);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) return setError("Enter an email like you@example.com.");
    setError(undefined);
    await send();
    setSentTo(email.trim());
  }

  if (sentTo) {
    return (
      <AuthCard title="Check your email" subtitle={`We sent a link to ${sentTo}. It works for 1 hour.`}>
        <Button href="/login" className="w-full">
          Back to log in
        </Button>
        <AuthSwitch
          text="Didn’t get the email?"
          linkText="Send again"
          onClick={async () => {
            await send();
            toast("Email sent again");
          }}
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset password" subtitle="Enter your email and we will send you a link to set a new password.">
      <form onSubmit={onSubmit} noValidate className="flex w-full flex-col items-center gap-5">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
          wrapperClassName="w-full"
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Sending…" : "Send reset link"}
        </Button>
        <AuthSwitch text="Remember your password?" linkText="Log in" href="/login" />
      </form>
    </AuthCard>
  );
}
