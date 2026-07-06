import { NextResponse } from "next/server";
import { getStore } from "@/lib/server-store";

export async function GET() {
  return NextResponse.json({ items: getStore().menuItems });
}
