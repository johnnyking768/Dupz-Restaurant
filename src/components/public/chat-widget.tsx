"use client";

import { createBrowserClient } from "@supabase/ssr";
import { MessageCircle, Send, Wifi, X } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { useApp } from "@/components/providers/app-provider";
import type { Database, ChatSender, ChatStatus } from "@/lib/supabase/database.types";
import { hasPublicSupabaseConfig, type ChatConnectionMode } from "@/lib/support-chat";
import type { ChatMessage, ChatSession } from "@/lib/types";

const CHAT_SESSION_KEY = "dupz-chat-session-id";

type SupabaseChatSession = Database["public"]["Tables"]["chat_sessions"]["Row"];
type SupabaseChatMessage = Database["public"]["Tables"]["chat_messages"]["Row"];

const connectionCopy: Record<ChatConnectionMode, string> = {
  connecting: "Connecting",
  supabase: "Live",
  demo: "Demo",
  offline: "Offline",
};

function toAppSender(sender: ChatSender): ChatMessage["sender"] {
  return sender.toUpperCase() as ChatMessage["sender"];
}

function toAppStatus(status: ChatStatus): ChatSession["status"] {
  return status.toUpperCase() as ChatSession["status"];
}

function mapSupabaseMessage(row: SupabaseChatMessage): ChatMessage {
  return {
    id: row.id,
    sender: toAppSender(row.sender),
    senderName: row.sender_name,
    body: row.body,
    createdAt: row.created_at,
  };
}

function patchSessionFromSupabase(session: ChatSession, row: SupabaseChatSession): ChatSession {
  return {
    ...session,
    customerName: row.customer_name,
    email: row.email,
    status: toAppStatus(row.status),
    assignedAgent: row.assigned_agent ?? undefined,
    updatedAt: row.updated_at,
  };
}

function appendMessage(session: ChatSession, message: ChatMessage): ChatSession {
  if (session.messages.some((item) => item.id === message.id)) return session;

  return {
    ...session,
    messages: [...session.messages, message].sort(
      (left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime(),
    ),
    updatedAt: message.createdAt,
  };
}

export function ChatWidget() {
  const { activeUser } = useApp();
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<ChatSession | null>(null);
  const [body, setBody] = useState("");
  const [name, setName] = useState(activeUser?.name ?? "Guest");
  const [email, setEmail] = useState(activeUser?.email ?? "");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [connectionMode, setConnectionMode] = useState<ChatConnectionMode>(
    hasPublicSupabaseConfig() ? "connecting" : "demo",
  );
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const sessionId = session?.id;

  useEffect(() => {
    if (!activeUser) return;
    const timer = window.setTimeout(() => {
      setName(activeUser.name);
      setEmail(activeUser.email);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeUser]);

  useEffect(() => {
    const storedSessionId = window.localStorage.getItem(CHAT_SESSION_KEY);
    if (!storedSessionId) return;

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/chat?sessionId=${storedSessionId}`, { cache: "no-store" });
        const data = (await response.json()) as { session?: ChatSession };
        if (data.session) setSession(data.session);
      } catch {
        window.localStorage.removeItem(CHAT_SESSION_KEY);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!sessionId) return;

    window.localStorage.setItem(CHAT_SESSION_KEY, sessionId);
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId || hasPublicSupabaseConfig()) return;

    const source = new EventSource(`/api/chat/stream?sessionId=${encodeURIComponent(sessionId)}`);
    source.onmessage = (event) => {
      const data = JSON.parse(event.data) as { session?: ChatSession };
      if (data.session) {
        setSession(data.session);
        setConnectionMode("demo");
      }
    };
    source.onerror = () => {
      setConnectionMode("offline");
      source.close();
    };

    return () => source.close();
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId || !hasPublicSupabaseConfig()) return;

    const supabase = createBrowserClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );

    const channel = supabase
      .channel(`support-chat:${sessionId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "chat_sessions",
          filter: `id=eq.${sessionId}`,
        },
        (payload) => {
          const row = payload.new as SupabaseChatSession;
          setSession((current) => (current ? patchSessionFromSupabase(current, row) : current));
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `session_id=eq.${sessionId}`,
        },
        (payload) => {
          const row = payload.new as SupabaseChatMessage;
          setSession((current) => (current ? appendMessage(current, mapSupabaseMessage(row)) : current));
        },
      )
      .subscribe((status) => {
        setConnectionMode(status === "SUBSCRIBED" ? "supabase" : "connecting");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [sessionId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.messages.length, open]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError("");

    if (!session) {
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, body, userId: activeUser?.id }),
        });
        const data = (await response.json()) as { error?: string; session?: ChatSession };
        if (!response.ok || !data.session) throw new Error(data.error ?? "Could not start chat");
        setSession(data.session);
        setBody("");
      } catch (chatError) {
        setError(chatError instanceof Error ? chatError.message : "Could not start chat");
      } finally {
        setSending(false);
      }
      return;
    }

    try {
      const response = await fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.id, body, sender: "CUSTOMER", senderName: name }),
      });
      const data = (await response.json()) as { error?: string; session?: ChatSession };
      if (!response.ok || !data.session) throw new Error(data.error ?? "Could not send message");
      setSession(data.session);
      setBody("");
    } catch (chatError) {
      setError(chatError instanceof Error ? chatError.message : "Could not send message");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <section className="mb-3 flex h-[520px] w-[min(92vw,380px)] flex-col overflow-hidden rounded-md border border-border bg-paper shadow-2xl shadow-charcoal/25">
          <header className="flex items-center justify-between bg-charcoal px-4 py-3 text-cream">
            <div>
              <h2 className="text-sm font-black">DUPZ Concierge</h2>
              <p className="flex items-center gap-1.5 text-xs text-cream/60">
                <Wifi className="size-3" />
                {connectionCopy[connectionMode]} support
              </p>
            </div>
            <button className="grid size-9 place-items-center rounded-md hover:bg-white/10" onClick={() => setOpen(false)} aria-label="Close chat">
              <X className="size-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {!session && (
              <div className="rounded-md bg-copper/10 p-3 text-sm text-charcoal">
                Start a support session. Staff can reply from the admin desk; the concierge bot keeps
                things moving while you wait.
              </div>
            )}
            {session?.messages.map((message) => (
              <div
                key={message.id}
                className={`max-w-[86%] rounded-md px-3 py-2 text-sm ${
                  message.sender === "CUSTOMER"
                    ? "ml-auto bg-copper text-white"
                    : "bg-charcoal/8 text-charcoal"
                }`}
              >
                <div className="text-[11px] font-black uppercase opacity-70">{message.senderName}</div>
                {message.body}
              </div>
            ))}
            {session?.status === "CLOSED" && (
              <p className="rounded-md bg-charcoal/5 p-3 text-center text-xs font-bold uppercase text-muted">
                This chat is closed.
              </p>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={submit} className="border-t border-border p-3">
            {!session && (
              <div className="mb-2 grid gap-2 sm:grid-cols-2">
                <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" required />
                <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" type="email" required />
              </div>
            )}
            {error && <p className="mb-2 rounded-md bg-danger/10 p-2 text-xs font-bold text-danger">{error}</p>}
            <div className="flex gap-2">
              <Input
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Type your message"
                disabled={session?.status === "CLOSED" || sending}
              />
              <Button
                type="submit"
                aria-label="Send message"
                disabled={session?.status === "CLOSED" || sending}
                icon={<Send className="size-4" />}
              />
            </div>
          </form>
        </section>
      )}
      <button
        className="grid size-14 place-items-center rounded-full bg-copper text-white shadow-xl shadow-copper/30 transition hover:bg-copper-dark"
        onClick={() => setOpen((value) => !value)}
        aria-label="Open live chat"
      >
        <MessageCircle className="size-6" />
      </button>
    </div>
  );
}
