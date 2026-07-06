import { NextResponse, type NextRequest } from "next/server";
import { adminRoles } from "@/lib/auth/roles";
import { requireApiRole } from "@/lib/auth/server";
import { addCoupon, getStore } from "@/lib/server-store";

export async function GET(request: NextRequest) {
  const auth = await requireApiRole(request, adminRoles);
  if (auth.response) return auth.response;

  return NextResponse.json({ coupons: getStore().coupons });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiRole(request, adminRoles);
  if (auth.response) return auth.response;

  const coupon = addCoupon(await request.json());
  return NextResponse.json({ coupon }, { status: 201 });
}
