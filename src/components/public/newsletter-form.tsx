"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type NewsletterFormProps = {
  compact?: boolean;
  dark?: boolean;
  source?: string;
  className?: string;
};

export function NewsletterForm({
  compact = false,
  dark = false,
  source = "website",
  className,
}: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const payload = (await response.json()) as { error?: string; created?: boolean };

      if (!response.ok) {
        throw new Error(payload.error ?? "Newsletter signup failed");
      }

      setStatus("success");
      setMessage(payload.created ? "You are on the list." : "You are already on the list.");
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Newsletter signup failed");
    }
  }

  return (
    <div
      className={cn(
        compact
          ? "max-w-md"
          : "rounded-lg border border-border bg-paper p-6 shadow-sm",
        dark && !compact && "border-white/10 bg-white/10 text-cream",
        className,
      )}
    >
      {!compact && (
        <div>
          <div className="flex items-center gap-2 text-sm font-black uppercase text-copper">
            <Mail className="size-4" />
            Chef notes
          </div>
          <h2 className="mt-3 font-serif text-3xl font-black">Fresh drops before the rush.</h2>
          <p className={cn("mt-2 text-sm leading-6 text-muted", dark && "text-cream/70")}>
            Get seasonal menu previews, private dining windows, and chef specials without the noise.
          </p>
        </div>
      )}

      <form onSubmit={submit} className={cn("flex gap-2", !compact && "mt-5")}>
        <input
          className={cn(
            "min-h-11 min-w-0 flex-1 rounded-md border px-3 text-sm outline-none transition placeholder:text-muted focus:border-copper",
            dark
              ? "border-white/10 bg-white/10 text-cream placeholder:text-cream/45"
              : "border-border bg-paper text-charcoal",
          )}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email for chef notes"
          aria-label="Newsletter email"
          required
        />
        <Button
          type="submit"
          disabled={status === "submitting"}
          icon={compact ? undefined : <Send className="size-4" />}
          className={cn(compact && "px-4")}
        >
          {compact ? "Join" : status === "submitting" ? "Joining" : "Join list"}
        </Button>
      </form>

      {message && (
        <p
          className={cn(
            "mt-3 flex items-center gap-2 text-sm font-bold",
            status === "error" ? "text-danger" : dark ? "text-gold" : "text-success",
          )}
          role={status === "error" ? "alert" : "status"}
        >
          {status === "success" && <CheckCircle2 className="size-4" />}
          {message}
        </p>
      )}
    </div>
  );
}
