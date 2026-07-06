"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { CheckCircle2, MessageSquare, Send, Wifi } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import type { Database, ChatSender, ChatStatus } from "@/lib/supabase/database.types";
import {
  chatStatusLabel,
  chatStatusTone,
  hasPublicSupabaseConfig,
  sortChatMessages,
  sortChatSessions,
  type ChatConnectionMode,
} from "@/lib/support-chat";
import type { ChatMessage, ChatSession } from "@/lib/types";
import { cn } from "@/lib/utils";

type SupabaseChatSession = Database["public"]["Tables"]["chat_sessions"]["Row"];
type SupabaseChatMessage = Database["public"]["Tables"]["chat_messages"]["Row"];

const connectionCopy: Record<ChatConnectionMode, string> = {
  connecting: "Connecting",
  supabase: "Live feed",
  demo: "Demo feed",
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

function upsertSession(sessions: ChatSession[], session: ChatSession) {
  const exists = sessions.some((item) => item.id === session.id);
  return sortChatSessions(exists ? sessions.map((item) => (item.id === session.id ? session : item)) : [session, ...sessions]);
}

function appendMessage(session: ChatSession, message: ChatMessage): ChatSession {
  if (session.messages.some((item) => item.id === message.id)) return session;

  return {
    ...session,
    messages: sortChatMessages([...session.messages, message]),
    updatedAt: message.createdAt,
  };
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function AdminChatDesk({ initialSessions }: { initialSessions: ChatSession[] }) {
  const [sessions, setSessions] = useState(() => sortChatSessions(initialSessions));
  const [selectedId, setSelectedId] = useState(initialSessions[0]?.id ?? "");
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [connectionMode, setConnectionMode] = useState<ChatConnectionMode>(
    hasPublicSupabaseConfig() ? "connecting" : "demo",
  );
  const selected = useMemo(
    () => sessions.find((session) => session.id === selectedId) ?? sessions[0] ?? null,
    [selectedId, sessions],
  );
  const waitingCount = sessions.filter((session) => session.status === "WAITING").length;

  useEffect(() => {
    if (hasPublicSupabaseConfig()) return;

    const source = new EventSource("/api/chat/stream");
    source.onmessage = (event) => {
      const data = JSON.parse(event.data) as { sessions?: ChatSession[] };
      if (data.sessions) {
        setSessions(sortChatSessions(data.sessions));
        setConnectionMode("demo");
      }
    };
    source.onerror = () => {
      setConnectionMode("offline");
      source.close();
    };

    return () => source.close();
  }, []);

  useEffect(() => {
    if (!hasPublicSupabaseConfig()) return;

    const supabase = createBrowserClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );

    const channel = supabase
      .channel("admin-support-desk")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_sessions" },
        (payload) => {
          const row = payload.new as SupabaseChatSession;
          setSessions((current) => {
            const existing = current.find((item) => item.id === row.id);
            if (!existing) return current;
            return upsertSession(current, patchSessionFromSupabase(existing, row));
          });
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages" },
        (payload) => {
          const row = payload.new as SupabaseChatMessage;
          setSessions((current) =>
            sortChatSessions(
              current.map((session) =>
                session.id === row.session_id ? appendMessage(session, mapSupabaseMessage(row)) : session,
              ),
            ),
          );
        },
      )
      .subscribe((status) => {
        setConnectionMode(status === "SUBSCRIBED" ? "supabase" : "connecting");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !reply.trim()) return;

    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: selected.id,
          body: reply,
          sender: "AGENT",
          senderName: "DUPZ Support",
        }),
      });
      const data = (await response.json()) as { error?: string; session?: ChatSession };
      if (!response.ok || !data.session) throw new Error(data.error ?? "Reply could not be sent");

      setSessions((current) => upsertSession(current, data.session!));
      setReply("");
    } catch (replyError) {
      setError(replyError instanceof Error ? replyError.message : "Reply could not be sent");
    } finally {
      setBusy(false);
    }
  }

  async function closeSelected() {
    if (!selected) return;

    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: selected.id, status: "CLOSED" }),
      });
      const data = (await response.json()) as { error?: string; session?: ChatSession };
      if (!response.ok || !data.session) throw new Error(data.error ?? "Chat could not be closed");

      setSessions((current) => upsertSession(current, data.session!));
    } catch (closeError) {
      setError(closeError instanceof Error ? closeError.message : "Chat could not be closed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-lg border border-border bg-paper p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <Badge>Support</Badge>
          <h2 className="mt-3 font-serif text-3xl font-black">Chat desk</h2>
          <p className="mt-2 text-sm font-bold text-muted">{waitingCount} waiting sessions</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-cream px-3 py-1 text-xs font-black uppercase text-muted">
          <Wifi className="size-3.5" />
          {connectionCopy[connectionMode]}
        </span>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="grid max-h-[26rem] gap-2 overflow-y-auto pr-1">
          {sessions.map((session) => (
            <button
              key={session.id}
              type="button"
              onClick={() => setSelectedId(session.id)}
              className={cn(
                "rounded-md border p-3 text-left transition hover:border-copper",
                selected?.id === session.id ? "border-copper bg-copper/10" : "border-border bg-cream",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-black">{session.customerName}</span>
                <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-black uppercase", chatStatusTone(session.status))}>
                  {chatStatusLabel(session.status)}
                </span>
              </div>
              <p className="mt-1 truncate text-xs text-muted">{session.messages.at(-1)?.body}</p>
            </button>
          ))}
        </div>

        <div className="min-h-[26rem] rounded-md border border-border bg-cream">
          {selected ? (
            <div className="flex h-full min-h-[26rem] flex-col">
              <div className="border-b border-border p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <MessageSquare className="size-4 text-copper" />
                      <h3 className="font-black">{selected.customerName}</h3>
                    </div>
                    <p className="mt-1 text-sm text-muted">{selected.email}</p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={busy || selected.status === "CLOSED"}
                    onClick={closeSelected}
                    icon={<CheckCircle2 className="size-4" />}
                  >
                    Close
                  </Button>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {sortChatMessages(selected.messages).map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "max-w-[88%] rounded-md px-3 py-2 text-sm",
                      message.sender === "CUSTOMER"
                        ? "bg-paper text-charcoal"
                        : message.sender === "AGENT"
                          ? "ml-auto bg-copper text-white"
                          : "bg-charcoal/8 text-charcoal",
                    )}
                  >
                    <div className="mb-1 flex items-center justify-between gap-3 text-[11px] font-black uppercase opacity-70">
                      <span>{message.senderName}</span>
                      <span>{formatTime(message.createdAt)}</span>
                    </div>
                    <p>{message.body}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={sendReply} className="border-t border-border p-4">
                {error && <p className="mb-2 rounded-md bg-danger/10 p-2 text-xs font-bold text-danger">{error}</p>}
                <div className="flex gap-2">
                  <Textarea
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    placeholder="Reply as DUPZ Support"
                    className="min-h-16 resize-none"
                    disabled={busy || selected.status === "CLOSED"}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    aria-label="Send support reply"
                    disabled={busy || selected.status === "CLOSED"}
                    icon={<Send className="size-4" />}
                  />
                </div>
              </form>
            </div>
          ) : (
            <div className="grid min-h-[26rem] place-items-center p-6 text-center text-sm font-bold text-muted">
              No support sessions yet.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
