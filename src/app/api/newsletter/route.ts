import { NextResponse, type NextRequest } from "next/server";
import { getNewsletterSubscriptions, subscribeNewsletter } from "@/lib/newsletter-store";

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function GET() {
  return NextResponse.json({ count: getNewsletterSubscriptions().length });
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;

  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid newsletter request" }, { status: 400 });
  }

  const email = readString(body.email);
  const source = readString(body.source) || "website";

  if (!isEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  const result = subscribeNewsletter({ email, source });
  return NextResponse.json(result, { status: result.created ? 201 : 200 });
}
