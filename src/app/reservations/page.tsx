"use client";

import { FormEvent, useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, UsersRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { useApp } from "@/components/providers/app-provider";
import type { Reservation } from "@/lib/types";

type Slot = { time: string; available: number; tableIds: string[] };

function tomorrowDate() {
  return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export default function ReservationsPage() {
  const { activeUser } = useApp();
  const [date, setDate] = useState(tomorrowDate);
  const [partySize, setPartySize] = useState(2);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [time, setTime] = useState("19:00");
  const [name, setName] = useState(activeUser?.name ?? "Amara King");
  const [email, setEmail] = useState(activeUser?.email ?? "customer@dupz.test");
  const [phone, setPhone] = useState(activeUser?.phone ?? "+2348121638903");
  const [requests, setRequests] = useState("");
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAvailability() {
      const response = await fetch(`/api/reservations/availability?date=${date}&partySize=${partySize}`);
      const data = await response.json();
      setSlots(data.availability);
      if (!data.availability.some((slot: Slot) => slot.time === time && slot.available > 0)) {
        const first = data.availability.find((slot: Slot) => slot.available > 0);
        if (first) setTime(first.time);
      }
    }
    loadAvailability();
  }, [date, partySize, time]);

  useEffect(() => {
    if (!activeUser) return;
    const timer = window.setTimeout(() => {
      setName(activeUser.name);
      setEmail(activeUser.email);
      setPhone(activeUser.phone);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeUser]);

  async function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: activeUser?.id ?? "usr-customer",
        customerName: name,
        email,
        phone,
        date,
        time,
        partySize,
        requests,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Reservation failed");
      return;
    }
    setReservation(data.reservation);
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Badge>Live table availability</Badge>
          <h1 className="mt-4 font-serif text-5xl font-black">Book a table</h1>
          <p className="mt-4 max-w-xl text-muted">
            Choose a date, time, party size, and special request. Availability is checked against
            the active table layout before confirmation.
          </p>
          <div className="mt-8 rounded-lg border border-border bg-charcoal p-6 text-cream">
            <h2 className="font-serif text-3xl font-black">Dining room capacity</h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Window", "2 tops"],
                ["Patio", "4-6"],
                ["Chef Counter", "2 seats"],
                ["Private", "10 seats"],
              ].map(([zone, size]) => (
                <div key={zone} className="rounded-md bg-white/10 p-4">
                  <p className="font-black">{zone}</p>
                  <p className="text-sm text-cream/65">{size}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={book} className="rounded-lg border border-border bg-paper p-6 shadow-sm">
          {reservation ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto size-14 text-success" />
              <h2 className="mt-5 font-serif text-4xl font-black">Reservation confirmed</h2>
              <p className="mt-3 text-muted">
                {reservation.id} for {reservation.partySize} on {reservation.date} at {reservation.time}.
              </p>
              <Button type="button" className="mt-6" onClick={() => setReservation(null)}>
                Book another
              </Button>
            </div>
          ) : (
            <>
              <h2 className="flex items-center gap-2 font-serif text-3xl font-black">
                <CalendarDays className="size-6 text-copper" />
                Reservation details
              </h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" className="mt-2" value={date} onChange={(event) => setDate(event.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="party">Party size</Label>
                  <Select id="party" className="mt-2" value={partySize} onChange={(event) => setPartySize(Number(event.target.value))}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((size) => (
                      <option key={size} value={size}>
                        {size} guests
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="mt-5">
                <Label>Available time slots</Label>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {slots.map((slot) => (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={slot.available === 0}
                      onClick={() => setTime(slot.time)}
                      className={`rounded-md border p-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                        time === slot.time ? "border-copper bg-copper text-white" : "border-border bg-cream"
                      }`}
                    >
                      {slot.time}
                      <span className="mt-1 block text-xs opacity-75">{slot.available} tables</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" className="mt-2" value={name} onChange={(event) => setName(event.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" className="mt-2" value={email} onChange={(event) => setEmail(event.target.value)} required />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" className="mt-2" value={phone} onChange={(event) => setPhone(event.target.value)} required />
                </div>
              </div>
              <div className="mt-4">
                <Label htmlFor="requests">Special requests</Label>
                <Textarea id="requests" className="mt-2" value={requests} onChange={(event) => setRequests(event.target.value)} placeholder="Occasion, seating preference, accessibility..." />
              </div>
              {error && <p className="mt-4 rounded-md bg-danger/10 p-3 text-sm font-bold text-danger">{error}</p>}
              <Button type="submit" className="mt-6 w-full" icon={<UsersRound className="size-4" />}>
                Confirm reservation
              </Button>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
