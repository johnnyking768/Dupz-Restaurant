"use client";

import { FormEvent, useState } from "react";
import { AlertCircle, CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { settings } from "@/lib/data";

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = (await response.json()) as { error?: string; session?: { id: string } };

      if (!response.ok) {
        throw new Error(payload.error ?? "Message could not be sent");
      }

      setStatus("success");
      setMessage(`Message received. Ticket ${payload.session?.id ?? "created"} is in the support queue.`);
      setForm(initialForm);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Message could not be sent");
    }
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
      <div>
        <Badge>Contact</Badge>
        <h1 className="mt-4 font-serif text-5xl font-black">Talk to DUPZ</h1>
        <p className="mt-4 text-muted">Questions about catering, private dining, delivery zones, or an order? Send the team a note.</p>
        <div className="mt-8 grid gap-3 text-sm text-muted">
          <p className="flex gap-2"><MapPin className="size-4 text-copper" /> {settings.address}</p>
          <p className="flex gap-2"><Phone className="size-4 text-copper" /> {settings.phone}</p>
          <p className="flex gap-2"><Mail className="size-4 text-copper" /> {settings.email}</p>
        </div>
        <iframe src={settings.mapEmbed} className="mt-8 h-72 w-full rounded-lg border border-border" loading="lazy" title="DUPZ map" />
      </div>
      <form onSubmit={submit} className="rounded-lg border border-border bg-paper p-6 shadow-sm">
        <h2 className="font-serif text-3xl font-black">Send a message</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              className="mt-2"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              className="mt-2"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              required
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              className="mt-2"
              value={form.subject}
              onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))}
              required
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              className="mt-2"
              value={form.message}
              onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
              required
            />
          </div>
        </div>
        {message && (
          <p
            className={`mt-4 flex items-center gap-2 rounded-md p-3 text-sm font-bold ${
              status === "error" ? "bg-danger/10 text-danger" : "bg-success/10 text-success"
            }`}
            role={status === "error" ? "alert" : "status"}
          >
            {status === "error" ? <AlertCircle className="size-4" /> : <CheckCircle2 className="size-4" />}
            {message}
          </p>
        )}
        <Button type="submit" className="mt-6 w-full" disabled={status === "sending"} icon={<Send className="size-4" />}>
          {status === "sending" ? "Sending" : "Send message"}
        </Button>
      </form>
    </section>
  );
}
