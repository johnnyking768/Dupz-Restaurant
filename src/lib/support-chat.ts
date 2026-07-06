import type { ChatMessage, ChatSession } from "@/lib/types";

export type ChatConnectionMode = "connecting" | "supabase" | "demo" | "offline";

type BotIntent = {
  keywords: string[];
  response: string;
};

const intents: BotIntent[] = [
  {
    keywords: ["order", "track", "delivery", "driver", "late"],
    response:
      "I can help with order status. Share your DUPZ order number and I will keep the ticket ready for our team.",
  },
  {
    keywords: ["reservation", "table", "booking", "patio"],
    response:
      "For reservations, include your preferred date, time, party size, and any seating notes.",
  },
  {
    keywords: ["allergy", "allergen", "nut", "gluten", "vegan"],
    response:
      "I noted a dietary question. Our staff will confirm ingredients before you order or dine with us.",
  },
  {
    keywords: ["hours", "open", "close", "closing"],
    response:
      "DUPZ is open late most evenings. Tell me your day of visit and staff will confirm exact service hours.",
  },
  {
    keywords: ["menu", "recommend", "popular", "spicy"],
    response:
      "Popular picks right now include Short Rib Ofada, Truffle Egusi Ravioli, and Hibiscus Ginger Spritz.",
  },
];

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function chatStatusLabel(status: ChatSession["status"]) {
  if (status === "WAITING") return "Waiting";
  if (status === "OPEN") return "Open";
  return "Closed";
}

export function chatStatusTone(status: ChatSession["status"]) {
  if (status === "WAITING") return "border-gold/40 bg-gold/15 text-copper";
  if (status === "OPEN") return "border-success/35 bg-success/10 text-success";
  return "border-charcoal/15 bg-charcoal/5 text-muted";
}

export function inferBotReply(message: string) {
  const text = message.toLowerCase();
  const intent = intents.find((item) => item.keywords.some((keyword) => text.includes(keyword)));

  return (
    intent?.response ??
    "Thanks, I added that to the support queue. A DUPZ team member can continue from the admin desk."
  );
}

export function sortChatSessions(sessions: ChatSession[]) {
  return [...sessions].sort(
    (left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
  );
}

export function sortChatMessages(messages: ChatMessage[]) {
  return [...messages].sort(
    (left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime(),
  );
}

export function hasPublicSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  return Boolean(
    url &&
      anonKey &&
      url.startsWith("https://") &&
      url.includes(".supabase.co") &&
      !url.includes("your-project-ref") &&
      !anonKey.startsWith("your-"),
  );
}
