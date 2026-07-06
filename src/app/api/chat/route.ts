import { NextResponse, type NextRequest } from "next/server";
import { addChatMessages, getStore, startChat, updateChatSession } from "@/lib/server-store";
import { inferBotReply, isEmail, readString, sortChatSessions } from "@/lib/support-chat";
import type { ChatMessage, ChatSession } from "@/lib/types";
import { nowIso, uid } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("sessionId");
  if (sessionId) {
    const session = getStore().chatSessions.find((item) => item.id === sessionId);
    return NextResponse.json({ session });
  }
  return NextResponse.json({ sessions: sortChatSessions(getStore().chatSessions) });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as Record<string, unknown>;
  const name = readString(body.name) || "Guest";
  const email = readString(body.email).toLowerCase() || "guest@dupz.test";
  const message = readString(body.body);

  if (!message) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  if (email !== "guest@dupz.test" && !isEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  const session = startChat({
    userId: readString(body.userId) || undefined,
    customerName: name,
    email,
    body: message,
  });
  return NextResponse.json({ session }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const body = (await request.json()) as Record<string, unknown>;
  const sessionId = readString(body.sessionId);
  const status = readString(body.status).toUpperCase() as ChatSession["status"] | "";
  const assignedAgent = readString(body.assignedAgent);

  if (!sessionId) {
    return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
  }

  if (status && !["OPEN", "WAITING", "CLOSED"].includes(status)) {
    return NextResponse.json({ error: "Invalid chat status" }, { status: 400 });
  }

  if (status || assignedAgent) {
    const session = updateChatSession(sessionId, {
      status: status || undefined,
      assignedAgent: assignedAgent || undefined,
    });
    if (!session) return NextResponse.json({ error: "Chat session not found" }, { status: 404 });
    return NextResponse.json({ session });
  }

  const sender = (readString(body.sender).toUpperCase() || "CUSTOMER") as ChatMessage["sender"];
  const senderName = readString(body.senderName) || (sender === "AGENT" ? "DUPZ Support" : "Guest");
  const messageBody = readString(body.body);

  if (!messageBody) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const createdAt = nowIso();
  const messages: ChatMessage[] = [
    {
      id: uid("msg").toLowerCase(),
      sender,
      senderName,
      body: messageBody,
      createdAt,
    },
  ];

  if (sender === "CUSTOMER") {
    messages.push({
      id: uid("msg").toLowerCase(),
      sender: "BOT",
      senderName: "DUPZ Concierge",
      body: inferBotReply(messageBody),
      createdAt: new Date(new Date(createdAt).getTime() + 650).toISOString(),
    });
  }

  let session = addChatMessages(sessionId, messages);
  if (!session) return NextResponse.json({ error: "Chat session not found" }, { status: 404 });
  if (sender === "AGENT") {
    session = updateChatSession(sessionId, { assignedAgent: senderName, status: "OPEN" });
  }
  return NextResponse.json({ session });
}
