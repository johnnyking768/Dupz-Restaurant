import { NextResponse, type NextRequest } from "next/server";
import { addOrder, getStore } from "@/lib/server-store";
import type { Order } from "@/lib/types";

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId");
  const orders = getStore().orders.filter((order) => !userId || order.userId === userId);
  return NextResponse.json({ orders });
}

export async function POST(request: NextRequest) {
  const order = (await request.json()) as Order;
  return NextResponse.json({ order: addOrder(order) }, { status: 201 });
}
