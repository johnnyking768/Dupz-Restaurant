import { NextResponse, type NextRequest } from "next/server";
import { getStore } from "@/lib/server-store";

const slots = ["17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"];

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
  const partySize = Number(request.nextUrl.searchParams.get("partySize") ?? 2);
  const store = getStore();
  const availability = slots.map((time) => {
    const booked = store.reservations.filter(
      (reservation) =>
        reservation.date === date && reservation.time === time && reservation.status !== "CANCELLED",
    );
    const availableTables = store.tables.filter(
      (table) => table.capacity >= partySize && !booked.some((reservation) => reservation.tableId === table.id),
    );
    return { time, available: availableTables.length, tableIds: availableTables.map((table) => table.id) };
  });

  return NextResponse.json({ date, partySize, availability });
}
