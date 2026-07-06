import { NextResponse, type NextRequest } from "next/server";
import { startChat } from "@/lib/server-store";

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;

  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid contact request" }, { status: 400 });
  }

  const name = readString(body.name);
  const email = readString(body.email).toLowerCase();
  const subject = readString(body.subject);
  const message = readString(body.message);

  if (!name || !email || !subject || !message) {
    return NextResponse.json({ error: "Name, email, subject, and message are required" }, { status: 400 });
  }

  if (!isEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  const session = startChat({
    customerName: name,
    email,
    body: `Contact form: ${subject}\n\n${message}`,
  });

  return NextResponse.json({ ok: true, session }, { status: 201 });
}
