"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [demoResetLink, setDemoResetLink] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function reset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setDemoResetLink("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Password reset failed");
      }

      setMessage(data.message);
      if (data.demoResetToken && data.demoResetEmail) {
        const params = new URLSearchParams({
          email: data.demoResetEmail,
          token: data.demoResetToken,
        });
        setDemoResetLink(`/reset-password?${params.toString()}`);
      }
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : "Password reset failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-16 sm:px-6 lg:px-8">
      <form onSubmit={reset} className="rounded-lg border border-border bg-paper p-6 shadow-sm">
        <h1 className="flex items-center gap-2 font-serif text-4xl font-black">
          <MailCheck className="size-7 text-copper" />
          Reset password
        </h1>
        <p className="mt-3 text-muted">Enter your email and we will queue reset instructions.</p>
        <div className="mt-6">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" className="mt-2" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </div>
        {message && <p className="mt-4 rounded-md bg-success/10 p-3 text-sm font-bold text-success">{message}</p>}
        {error && <p className="mt-4 rounded-md bg-danger/10 p-3 text-sm font-bold text-danger">{error}</p>}
        {demoResetLink && (
          <Link href={demoResetLink} className="mt-4 block text-sm font-bold text-copper">
            Open demo reset page
          </Link>
        )}
        <Button type="submit" className="mt-6 w-full" disabled={submitting}>
          {submitting ? "Sending" : "Send reset link"}
        </Button>
      </form>
    </section>
  );
}
