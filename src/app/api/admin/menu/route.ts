import { NextResponse, type NextRequest } from "next/server";
import { adminRoles } from "@/lib/auth/roles";
import { requireApiRole } from "@/lib/auth/server";
import { addMenuItem, deleteMenuItem, getStore, updateMenuItem } from "@/lib/server-store";

export async function GET(request: NextRequest) {
  const auth = await requireApiRole(request, adminRoles);
  if (auth.response) return auth.response;

  return NextResponse.json({ items: getStore().menuItems });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiRole(request, adminRoles);
  if (auth.response) return auth.response;

  const item = addMenuItem(await request.json());
  return NextResponse.json({ item }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiRole(request, adminRoles);
  if (auth.response) return auth.response;

  const body = await request.json();
  const item = updateMenuItem(body.id, body.patch ?? body);
  if (!item) return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiRole(request, adminRoles);
  if (auth.response) return auth.response;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Menu item id is required" }, { status: 400 });
  return NextResponse.json({ ok: deleteMenuItem(id) });
}
