import { NextResponse, type NextRequest } from "next/server";
import { getStore } from "@/lib/server-store";

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const order = getStore().orders.find((item) => item.id === id);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  return NextResponse.json({ order });
}
