import { NextResponse, type NextRequest } from "next/server";
import { adminRoles } from "@/lib/auth/roles";
import { requireApiRole } from "@/lib/auth/server";
import { getStore, updateOrderStatus } from "@/lib/server-store";
import type { OrderStatus } from "@/lib/types";

export async function GET(request: NextRequest) {
  const auth = await requireApiRole(request, adminRoles);
  if (auth.response) return auth.response;

  return NextResponse.json({ orders: getStore().orders });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiRole(request, adminRoles);
  if (auth.response) return auth.response;

  const body = (await request.json()) as { orderId?: string; status?: OrderStatus };
  if (!body.orderId || !body.status) {
    return NextResponse.json({ error: "orderId and status are required" }, { status: 400 });
  }
  const order = updateOrderStatus(body.orderId, body.status);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  return NextResponse.json({ order });
}
