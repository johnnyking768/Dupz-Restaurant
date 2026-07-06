import { NextResponse, type NextRequest } from "next/server";
import { addReservation, getStore, updateReservation } from "@/lib/server-store";

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId");
  const reservations = getStore().reservations.filter((item) => !userId || item.userId === userId);
  return NextResponse.json({ reservations });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const reservation = addReservation({
    userId: body.userId ?? "usr-customer",
    customerName: body.customerName ?? "Guest Diner",
    email: body.email ?? "guest@dupz.test",
    phone: body.phone ?? "",
    date: body.date,
    time: body.time,
    partySize: Number(body.partySize ?? 2),
    requests: body.requests,
  });
  if (!reservation) return NextResponse.json({ error: "No table available" }, { status: 409 });
  return NextResponse.json({ reservation }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const reservation = updateReservation(body.id, body.patch ?? body);
  if (!reservation) return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
  return NextResponse.json({ reservation });
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Reservation id is required" }, { status: 400 });
  const reservation = updateReservation(id, { status: "CANCELLED" });
  if (!reservation) return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
  return NextResponse.json({ reservation });
}
