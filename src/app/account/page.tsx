import {
  CalendarDays,
  Gift,
  Home,
  MapPin,
  PackageCheck,
  ReceiptText,
  Star,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { customerRoles } from "@/lib/auth/roles";
import { requirePageRole } from "@/lib/auth/server";
import { getStore } from "@/lib/server-store";
import type { OrderStatus, ReservationStatus } from "@/lib/types";
import { money } from "@/lib/utils";

export const metadata = {
  title: "Account",
  description: "Review DUPZ RESTAURANT orders, reservations, loyalty, and saved details.",
};

const orderStyles: Record<OrderStatus, string> = {
  PLACED: "border-gold/40 bg-gold/10 text-copper",
  CONFIRMED: "border-sage/40 bg-sage/10 text-sage",
  PREPARING: "border-copper/40 bg-copper/10 text-copper",
  READY: "border-success/40 bg-success/10 text-success",
  OUT_FOR_DELIVERY: "border-success/40 bg-success/10 text-success",
  COMPLETED: "border-charcoal/20 bg-charcoal/5 text-muted",
  CANCELLED: "border-danger/30 bg-danger/10 text-danger",
};

const reservationStyles: Record<ReservationStatus, string> = {
  PENDING: "border-gold/40 bg-gold/10 text-copper",
  CONFIRMED: "border-success/40 bg-success/10 text-success",
  SEATED: "border-sage/40 bg-sage/10 text-sage",
  COMPLETED: "border-charcoal/20 bg-charcoal/5 text-muted",
  CANCELLED: "border-danger/30 bg-danger/10 text-danger",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export default async function AccountPage() {
  const user = await requirePageRole(customerRoles, "/account");

  const store = getStore();
  const orders = store.orders.filter((order) => order.userId === user.id);
  const reservations = store.reservations.filter((reservation) => reservation.userId === user.id);
  const activeOrders = orders.filter(
    (order) => !["COMPLETED", "CANCELLED"].includes(order.status),
  );
  const upcomingReservations = reservations.filter(
    (reservation) => !["COMPLETED", "CANCELLED"].includes(reservation.status),
  );
  const lifetimeSpend = orders
    .filter((order) => order.paymentStatus === "PAID")
    .reduce((sum, order) => sum + order.total, 0);

  const stats = [
    { label: "Loyalty points", value: user.loyaltyPoints.toLocaleString(), icon: Gift },
    { label: "Active orders", value: activeOrders.length.toString(), icon: Truck },
    { label: "Reservations", value: upcomingReservations.length.toString(), icon: CalendarDays },
    { label: "Lifetime spend", value: money(lifetimeSpend), icon: ReceiptText },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="rounded-lg border border-border bg-charcoal p-6 text-cream shadow-sm">
          <Badge className="border-gold/40 bg-gold/15 text-gold">{user.tier} member</Badge>
          <h1 className="mt-5 font-serif text-5xl font-black text-white">Good to see you, {user.name}.</h1>
          <p className="mt-4 max-w-2xl text-cream/70">
            Your orders, reservations, saved addresses, and rewards are in one place.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-lg border border-white/10 bg-white/8 p-4">
                  <Icon className="size-5 text-gold" />
                  <p className="mt-3 text-xs font-bold uppercase text-cream/55">{stat.label}</p>
                  <p className="mt-1 text-2xl font-black text-white">{stat.value}</p>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="rounded-lg border border-border bg-paper p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="grid size-14 place-items-center rounded-full bg-copper text-xl font-black text-white">
              {user.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div>
              <h2 className="font-serif text-2xl font-black">{user.name}</h2>
              <p className="text-sm text-muted">{user.email}</p>
            </div>
          </div>
          <dl className="mt-6 grid gap-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Phone</dt>
              <dd className="font-bold">{user.phone}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Notifications</dt>
              <dd className="font-bold">
                {user.notificationPrefs.orderUpdates ? "Order updates on" : "Order updates off"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Default role</dt>
              <dd className="font-bold">{user.role}</dd>
            </div>
          </dl>
          <ButtonLink href="/menu" className="mt-6 w-full" icon={<PackageCheck className="size-4" />}>
            Reorder favorites
          </ButtonLink>
        </aside>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="rounded-lg border border-border bg-paper p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge>Orders</Badge>
              <h2 className="mt-3 font-serif text-3xl font-black">Recent activity</h2>
            </div>
            <ButtonLink href="/menu" variant="secondary">
              Start new order
            </ButtonLink>
          </div>

          <div className="mt-6 grid gap-4">
            {orders.map((order) => (
              <article key={order.id} className="rounded-lg border border-border bg-cream p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-2xl font-black">{order.id}</h3>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-black ${orderStyles[order.status]}`}
                      >
                        {order.status.replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {order.type.replace("_", " ")} / {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-lg font-black text-copper">{money(order.total)}</div>
                </div>
                <div className="mt-4 grid gap-2">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-4 text-sm">
                      <span className="text-muted">
                        {item.quantity}x {item.name}
                      </span>
                      <span className="font-bold">{money(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href={`/track/${order.id}`} variant="secondary" className="flex-1">
                    Track order
                  </ButtonLink>
                  <ButtonLink href={`/order/${order.id}`} variant="ghost" className="flex-1">
                    Receipt
                  </ButtonLink>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <section className="rounded-lg border border-border bg-paper p-6 shadow-sm">
            <Badge>Reservations</Badge>
            <h2 className="mt-3 font-serif text-3xl font-black">Tables</h2>
            <div className="mt-5 grid gap-3">
              {reservations.map((reservation) => (
                <article key={reservation.id} className="rounded-lg border border-border bg-cream p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl font-black">{reservation.date}</h3>
                      <p className="mt-1 text-sm text-muted">
                        {reservation.time} / Party of {reservation.partySize}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs font-black ${reservationStyles[reservation.status]}`}
                    >
                      {reservation.status}
                    </span>
                  </div>
                  {reservation.requests && (
                    <p className="mt-3 rounded-md bg-paper px-3 py-2 text-sm text-muted">
                      {reservation.requests}
                    </p>
                  )}
                </article>
              ))}
            </div>
            <ButtonLink href="/reservations" className="mt-5 w-full" icon={<CalendarDays className="size-4" />}>
              Book another table
            </ButtonLink>
          </section>

          <section className="rounded-lg border border-border bg-paper p-6 shadow-sm">
            <Badge>Saved details</Badge>
            <h2 className="mt-3 font-serif text-3xl font-black">Addresses</h2>
            <div className="mt-5 grid gap-3">
              {user.addresses.map((address) => (
                <article key={address.id} className="rounded-lg border border-border bg-cream p-4">
                  <div className="flex items-center gap-2 font-black">
                    {address.default ? <Home className="size-4 text-copper" /> : <MapPin className="size-4 text-copper" />}
                    {address.label}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    {address.line1}, {address.city}, {address.state} {address.postalCode}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-border bg-paper p-6 shadow-sm">
            <Badge>Rewards</Badge>
            <h2 className="mt-3 font-serif text-3xl font-black">Guest rating</h2>
            <div className="mt-4 flex gap-1 text-gold">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} className="size-5 fill-gold" />
              ))}
            </div>
            <p className="mt-3 text-sm leading-6 text-muted">
              Keep ordering and booking through DUPZ to unlock Gold perks, surprise desserts, and
              early table access.
            </p>
          </section>
        </div>
      </section>
    </main>
  );
}
