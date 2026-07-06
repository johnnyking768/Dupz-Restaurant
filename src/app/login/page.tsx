"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, CheckCircle2, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { useApp } from "@/components/providers/app-provider";
import { roleRedirect, safeRelativePath } from "@/lib/auth/redirects";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setActiveUser } = useApp();
  const [email, setEmail] = useState("customer@dupz.test");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const resetSuccess = params.get("reset") === "success";
  const authError = params.get("error");

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Login failed");
        return;
      }
      setActiveUser(data.user);
      router.push(safeRelativePath(params.get("next"), data.redirectTo ?? roleRedirect(data.user.role)));
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto grid max-w-5xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
      <div>
        <h1 className="font-serif text-5xl font-black">Welcome back</h1>
        <p className="mt-4 text-muted">
          Demo accounts: customer@dupz.test, admin@dupz.test, kitchen@dupz.test, staff@dupz.test.
          Password for each is password123.
        </p>
        {resetSuccess && (
          <p className="mt-6 flex items-center gap-2 rounded-md bg-success/10 p-3 text-sm font-bold text-success">
            <CheckCircle2 className="size-4" />
            Password updated. Log in with your new password.
          </p>
        )}
        {authError && (
          <p className="mt-6 flex items-center gap-2 rounded-md bg-danger/10 p-3 text-sm font-bold text-danger">
            <AlertCircle className="size-4" />
            {authError}
          </p>
        )}
      </div>
      <form onSubmit={login} className="rounded-lg border border-border bg-paper p-6 shadow-sm">
        <h2 className="flex items-center gap-2 font-serif text-3xl font-black">
          <LockKeyhole className="size-6 text-copper" />
          Login
        </h2>
        <div className="mt-6 grid gap-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" className="mt-2" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" className="mt-2" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </div>
        </div>
        {error && <p className="mt-4 rounded-md bg-danger/10 p-3 text-sm font-bold text-danger">{error}</p>}
        <Button type="submit" className="mt-6 w-full" disabled={submitting}>
          {submitting ? "Logging in" : "Login"}
        </Button>
        <div className="mt-4 flex justify-between text-sm font-bold text-copper">
          <Link href="/signup">Create account</Link>
          <Link href="/forgot-password">Forgot password</Link>
        </div>
      </form>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="h-96 rounded-lg border border-border bg-paper shadow-sm" />
        </section>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
