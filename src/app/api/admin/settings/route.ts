import { NextResponse, type NextRequest } from "next/server";
import { adminRoles } from "@/lib/auth/roles";
import { requireApiRole } from "@/lib/auth/server";
import { getStore, updateSettings } from "@/lib/server-store";

export async function GET(request: NextRequest) {
  const auth = await requireApiRole(request, adminRoles);
  if (auth.response) return auth.response;

  return NextResponse.json({ settings: getStore().settings });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiRole(request, adminRoles);
  if (auth.response) return auth.response;

  const settings = updateSettings(await request.json());
  return NextResponse.json({ settings });
}
