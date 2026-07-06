"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { useApp } from "@/components/providers/app-provider";

function ResetPasswordForm() {
  const params = useSearchParams();
  const { setActiveUser } = useApp();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [token, setToken] = useState(params.get("token") ?? "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setStatus("error");
      setMessage("Passwords do not match");
      return;
    }

    setStatus("saving");

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, password }),
      });
      const data = (await response.json()) as { error?: string; message?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Password reset failed");
      }

      setActiveUser(null);
      setStatus("success");
      setMessage(data.message ?? "Password updated. You can now log in.");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Password reset failed");
    }
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-16 sm:px-6 lg:px-8">
      <form onSubmit={submit} className="rounded-lg border border-border bg-paper p-6 shadow-sm">
        <h1 className="flex items-center gap-2 font-serif text-4xl font-black">
          <KeyRound className="size-7 text-copper" />
          Set a new password
        </h1>
        <p className="mt-3 text-muted">
          Use the secure reset link from your email. Demo mode can use the email and token shown on
          the forgot password page.
        </p>

        <div className="mt-6 grid gap-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              className="mt-2"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Only needed in demo mode"
            />
          </div>
          <div>
            <Label htmlFor="token">Demo reset token</Label>
            <Input
              id="token"
              className="mt-2"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              placeholder="Only needed in demo mode"
            />
          </div>
          <div>
            <Label htmlFor="password">New password</Label>
            <Input
              id="password"
              type="password"
              className="mt-2"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>
          <div>
            <Label htmlFor="confirm-password">Confirm password</Label>
            <Input
              id="confirm-password"
              type="password"
              className="mt-2"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>
        </div>

        {message && (
          <p
            className={`mt-4 rounded-md p-3 text-sm font-bold ${
              status === "error" ? "bg-danger/10 text-danger" : "bg-success/10 text-success"
            }`}
            role={status === "error" ? "alert" : "status"}
          >
            {message}
          </p>
        )}

        <Button type="submit" className="mt-6 w-full" disabled={status === "saving"}>
          {status === "saving" ? "Updating" : "Update password"}
        </Button>

        {status === "success" && (
          <Link href="/login?reset=success" className="mt-4 block text-center text-sm font-bold text-copper">
            Return to login
          </Link>
        )}
      </form>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="h-96 rounded-lg border border-border bg-paper shadow-sm" />
        </section>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
