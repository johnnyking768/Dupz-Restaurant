"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { useApp } from "@/components/providers/app-provider";

export default function SignupPage() {
  const router = useRouter();
  const { setActiveUser } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function signup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Signup failed");
        return;
      }

      if (data.emailConfirmationRequired) {
        setMessage("Check your email to confirm your account. The link will bring you back to your dashboard.");
        return;
      }

      if (data.user) setActiveUser(data.user);
      router.push(data.redirectTo ?? "/account");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <form onSubmit={signup} className="rounded-lg border border-border bg-paper p-6 shadow-sm">
        <h1 className="flex items-center gap-2 font-serif text-4xl font-black">
          <UserPlus className="size-7 text-copper" />
          Create your DUPZ account
        </h1>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" className="mt-2" value={name} onChange={(event) => setName(event.target.value)} required />
          </div>
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" className="mt-2" value={phone} onChange={(event) => setPhone(event.target.value)} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" className="mt-2" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" className="mt-2" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
          </div>
        </div>
        {error && <p className="mt-4 rounded-md bg-danger/10 p-3 text-sm font-bold text-danger">{error}</p>}
        {message && <p className="mt-4 rounded-md bg-success/10 p-3 text-sm font-bold text-success">{message}</p>}
        <Button type="submit" className="mt-6 w-full" disabled={submitting}>
          {submitting ? "Creating account" : "Sign up"}
        </Button>
      </form>
    </section>
  );
}
