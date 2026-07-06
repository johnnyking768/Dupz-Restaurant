"use client";

import { FormEvent, useMemo, useState } from "react";
import { CalendarClock, CreditCard, MapPin, Truck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { useApp } from "@/components/providers/app-provider";
import { demoUsers } from "@/lib/data";
import type { Address, OrderType } from "@/lib/types";
import { money } from "@/lib/utils";

const defaultCustomer = {
  id: demoUsers[0].id,
  name: demoUsers[0].name,
  email: demoUsers[0].email,
  addresses: demoUsers[0].addresses,
};

function createScheduleOptions() {
  const now = Date.now();
  return [
    { label: "In 1 hour", value: new Date(now + 60 * 60 * 1000).toISOString().slice(0, 16) },
    { label: "In 2 hours", value: new Date(now + 2 * 60 * 60 * 1000).toISOString().slice(0, 16) },
  ];
}

export default function CheckoutPage() {
  const { cart, cartSubtotal, activeUser, clearCart } = useApp();
  const demoCustomer = activeUser ?? defaultCustomer;
  const [type, setType] = useState<OrderType>("DELIVERY");
  const [address, setAddress] = useState<Address>(demoCustomer.addresses[0] ?? {
    id: "addr-new",
    label: "New",
    line1: "",
    city: "",
    state: "",
    postalCode: "",
  });
  const [couponCode, setCouponCode] = useState("DUPZ10");
  const [tip, setTip] = useState(6000);
  const [scheduledFor, setScheduledFor] = useState("ASAP");
  const [instructions, setInstructions] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scheduleOptions] = useState(createScheduleOptions);

  const deliveryFee = type === "DELIVERY" ? 4000 : 0;
  const discount = couponCode.toUpperCase() === "DUPZ10" && cartSubtotal >= 35000 ? cartSubtotal * 0.1 : 0;
  const tax = (cartSubtotal - discount) * 0.1;
  const total = useMemo(
    () => cartSubtotal - discount + deliveryFee + tax + tip,
    [cartSubtotal, deliveryFee, discount, tax, tip],
  );

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart.length) return;
    setLoading(true);
    setError("");

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cart,
        type,
        address: type === "DELIVERY" ? address : undefined,
        couponCode,
        tip,
        scheduledFor:
          scheduledFor === "ASAP" ? undefined : new Date(`${scheduledFor}:00`).toISOString(),
        customer: {
          id: demoCustomer.id,
          name: demoCustomer.name,
          email: demoCustomer.email,
        },
        instructions,
      }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Checkout failed");
      return;
    }
    clearCart();
    window.location.href = data.checkoutUrl;
  }

  if (!cart.length) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center">
        <CreditCard className="mx-auto size-12 text-copper" />
        <h1 className="mt-5 font-serif text-4xl font-black">Nothing to checkout.</h1>
        <p className="mt-3 text-muted">Your cart is empty.</p>
        <ButtonLink href="/menu" className="mt-6">
          Browse menu
        </ButtonLink>
      </section>
    );
  }

  return (
    <form onSubmit={checkout} className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-8">
      <div>
        <h1 className="font-serif text-5xl font-black">Checkout</h1>
        <p className="mt-3 text-muted">Delivery, pickup, schedule, tip, and payment all flow into order creation.</p>

        <section className="mt-8 rounded-lg border border-border bg-paper p-6">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-black">
            <Truck className="size-5 text-copper" />
            Fulfillment
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {(["DELIVERY", "PICKUP", "DINE_IN"] as OrderType[]).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setType(option)}
                className={`rounded-md border p-4 text-left font-bold transition ${
                  type === option ? "border-copper bg-copper text-white" : "border-border bg-cream"
                }`}
              >
                {option.replace("_", " ")}
              </button>
            ))}
          </div>
        </section>

        {type === "DELIVERY" && (
          <section className="mt-5 rounded-lg border border-border bg-paper p-6">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-black">
              <MapPin className="size-5 text-copper" />
              Address
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="line1">Street</Label>
                <Input id="line1" className="mt-2" value={address.line1} onChange={(event) => setAddress({ ...address, line1: event.target.value })} required />
              </div>
              <div>
                <Label htmlFor="city">City</Label>
                <Input id="city" className="mt-2" value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} required />
              </div>
              <div>
                <Label htmlFor="state">State</Label>
                <Input id="state" className="mt-2" value={address.state} onChange={(event) => setAddress({ ...address, state: event.target.value })} required />
              </div>
              <div>
                <Label htmlFor="zip">Postal code</Label>
                <Input id="zip" className="mt-2" value={address.postalCode} onChange={(event) => setAddress({ ...address, postalCode: event.target.value })} required />
              </div>
            </div>
          </section>
        )}

        <section className="mt-5 rounded-lg border border-border bg-paper p-6">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-black">
            <CalendarClock className="size-5 text-copper" />
            Timing and notes
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="schedule">Schedule</Label>
              <Select id="schedule" className="mt-2" value={scheduledFor} onChange={(event) => setScheduledFor(event.target.value)}>
                <option>ASAP</option>
                {scheduleOptions.map((option) => (
                  <option key={option.label} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="coupon">Coupon</Label>
              <Input id="coupon" className="mt-2 uppercase" value={couponCode} onChange={(event) => setCouponCode(event.target.value)} />
            </div>
          </div>
          <div className="mt-4">
            <Label htmlFor="instructions">Order notes</Label>
            <Textarea id="instructions" className="mt-2" value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Delivery handoff, allergies, or pickup notes" />
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-lg border border-border bg-paper p-6 shadow-sm lg:sticky lg:top-28">
        <h2 className="font-serif text-3xl font-black">Payment</h2>
        <div className="mt-5 grid gap-3">
          {[4000, 6000, 8000, 10000].map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => setTip(amount)}
              className={`rounded-md border px-3 py-2 text-sm font-bold ${
                tip === amount ? "border-copper bg-copper text-white" : "border-border bg-cream"
              }`}
            >
              Tip {money(amount)}
            </button>
          ))}
        </div>
        <dl className="mt-6 grid gap-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd className="font-bold">{money(cartSubtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Coupon</dt>
            <dd className="font-bold text-success">-{money(discount)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd className="font-bold">{money(deliveryFee)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Tax</dt>
            <dd className="font-bold">{money(tax)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Tip</dt>
            <dd className="font-bold">{money(tip)}</dd>
          </div>
          <div className="flex justify-between border-t border-border pt-3 text-xl">
            <dt className="font-black">Total</dt>
            <dd className="font-black text-copper">{money(total)}</dd>
          </div>
        </dl>
        {error && <p className="mt-4 rounded-md bg-danger/10 p-3 text-sm font-bold text-danger">{error}</p>}
        <Button type="submit" className="mt-6 w-full" disabled={loading} icon={<CreditCard className="size-4" />}>
          {loading ? "Creating order..." : "Pay and place order"}
        </Button>
        <p className="mt-3 text-xs leading-5 text-muted">
          If Stripe keys are missing, checkout uses the built-in demo payment provider and creates a
          paid order immediately.
        </p>
      </aside>
    </form>
  );
}
