import {
  CalendarDays,
  ChefHat,
  ClipboardList,
  CircleDollarSign,
  Settings,
  ShoppingBag,
  TicketPercent,
  Truck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { adminRoles } from "@/lib/auth/roles";
import { requirePageRole } from "@/lib/auth/server";
import { getStore } from "@/lib/server-store";
import type { OrderStatus } from "@/lib/types";
import { money, percent } from "@/lib/utils";
import { AdminChatDesk } from "@/app/admin/admin-chat-desk";

export const metadata = {
  title: "Admin Dashboard",
  description: "Manage DUPZ RESTAURANT orders, menu, coupons, reservations, and operations.",
};

const statusStyles: Record<OrderStatus, string> = {
  PLACED: "border-gold/40 bg-gold/10 text-copper",
  CONFIRMED: "border-sage/40 bg-sage/10 text-sage",
  PREPARING: "border-copper/40 bg-copper/10 text-copper",
  READY: "border-success/40 bg-success/10 text-success",
  OUT_FOR_DELIVERY: "border-success/40 bg-success/10 text-success",
  COMPLETED: "border-charcoal/20 bg-charcoal/5 text-muted",
  CANCELLED: "border-danger/30 bg-danger/10 text-danger",
};

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export default async function AdminPage() {
  await requirePageRole(adminRoles, "/admin");

  const store = getStore();
  const paidOrders = store.orders.filter((order) => order.paymentStatus === "PAID");
  const openOrders = store.orders.filter(
    (order) => !["COMPLETED", "CANCELLED"].includes(order.status),
  );
  const revenue = paidOrders.reduce((sum, order) => sum + order.total, 0);
  const averageTicket = paidOrders.length ? revenue / paidOrders.length : 0;
  const menuAvailability =
    store.menuItems.filter((item) => item.available !== false).length / store.menuItems.length;
  const publishedReviews = store.reviews.filter((review) => review.status === "PUBLISHED");
  const averageRating =
    publishedReviews.reduce((sum, review) => sum + review.rating, 0) / publishedReviews.length;

  const stats = [
    { label: "Paid revenue", value: money(revenue), helper: "Demo order book", icon: CircleDollarSign },
    { label: "Open orders", value: openOrders.length.toString(), helper: "Kitchen and delivery", icon: ShoppingBag },
    { label: "Avg ticket", value: money(averageTicket), helper: "Paid orders", icon: ClipboardList },
    { label: "Menu live", value: percent(menuAvailability), helper: "Items available", icon: ChefHat },
  ];

  const popularItems = [...store.menuItems]
    .sort((a, b) => b.reviews * b.rating - a.reviews * a.rating)
    .slice(0, 6);

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <section className="rounded-lg border border-border bg-charcoal p-6 text-cream shadow-sm">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Badge className="border-gold/40 bg-gold/15 text-gold">Operations</Badge>
            <h1 className="mt-5 font-serif text-5xl font-black text-white">DUPZ control room</h1>
            <p className="mt-4 max-w-2xl text-cream/70">
              Live restaurant health across order flow, tables, menu performance, coupons, chat, and
              staff coverage.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/kitchen" variant="secondary" className="border-white/20 bg-white/10 text-white hover:bg-white/15">
              Kitchen display
            </ButtonLink>
            <ButtonLink href="/menu">Preview menu</ButtonLink>
          </div>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <article key={stat.label} className="rounded-lg border border-white/10 bg-white/8 p-4">
                <Icon className="size-5 text-gold" />
                <p className="mt-3 text-xs font-bold uppercase text-cream/55">{stat.label}</p>
                <p className="mt-1 text-2xl font-black text-white">{stat.value}</p>
                <p className="mt-1 text-xs text-cream/55">{stat.helper}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-lg border border-border bg-paper p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge>Orders</Badge>
              <h2 className="mt-3 font-serif text-3xl font-black">Service queue</h2>
            </div>
            <p className="text-sm font-bold text-muted">{openOrders.length} active tickets</p>
          </div>

          <div className="mt-6 grid gap-4">
            {store.orders.map((order) => (
              <article key={order.id} className="rounded-lg border border-border bg-cream p-4">
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_180px]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-2xl font-black">{order.id}</h3>
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-black ${statusStyles[order.status]}`}>
                        {order.status.replaceAll("_", " ")}
                      </span>
                      <span className="rounded-full border border-border bg-paper px-2.5 py-1 text-xs font-black text-muted">
                        {order.type.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {order.customerName} / {formatTime(order.createdAt)}
                    </p>
                    <div className="mt-4 grid gap-2">
                      {order.items.map((item) => (
                        <p key={item.id} className="text-sm text-muted">
                          <span className="font-black text-charcoal">{item.quantity}x</span> {item.name}
                        </p>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-md bg-paper p-4">
                    <p className="text-xs font-bold uppercase text-muted">Total</p>
                    <p className="mt-1 text-2xl font-black text-copper">{money(order.total)}</p>
                    <p className="mt-2 text-xs font-bold text-muted">
                      {order.paymentProvider} / {order.paymentStatus}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="grid gap-6">
          <section className="rounded-lg border border-border bg-paper p-6 shadow-sm">
            <Badge>Reservations</Badge>
            <h2 className="mt-3 font-serif text-3xl font-black">Floor book</h2>
            <div className="mt-5 grid gap-3">
              {store.reservations.map((reservation) => (
                <article key={reservation.id} className="rounded-lg border border-border bg-cream p-4">
                  <div className="flex justify-between gap-3">
                    <div>
                      <h3 className="font-black">{reservation.customerName}</h3>
                      <p className="mt-1 text-sm text-muted">
                        {reservation.date} at {reservation.time}
                      </p>
                    </div>
                    <p className="text-sm font-black text-copper">{reservation.partySize} top</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <AdminChatDesk initialSessions={store.chatSessions} />
        </aside>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-border bg-paper p-6 shadow-sm lg:col-span-2">
          <Badge>Menu</Badge>
          <h2 className="mt-3 font-serif text-3xl font-black">Top dishes</h2>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {popularItems.map((item) => (
              <article key={item.id} className="rounded-lg border border-border bg-cream p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-xl font-black">{item.name}</h3>
                    <p className="mt-1 text-sm text-muted">{item.category}</p>
                  </div>
                  <p className="font-black text-copper">{money(item.price)}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-bold text-muted">
                    {item.rating} stars
                  </span>
                  <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-bold text-muted">
                    {item.reviews} reviews
                  </span>
                  <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-bold text-muted">
                    {item.prepMinutes} min
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <section className="rounded-lg border border-border bg-paper p-6 shadow-sm">
            <Badge>Coupons</Badge>
            <h2 className="mt-3 font-serif text-3xl font-black">Promos</h2>
            <div className="mt-5 grid gap-3">
              {store.coupons.map((coupon) => (
                <article key={coupon.id} className="rounded-lg border border-border bg-cream p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <TicketPercent className="size-4 text-copper" />
                      <h3 className="font-black">{coupon.code}</h3>
                    </div>
                    <span className="text-sm font-black text-copper">
                      {coupon.type === "PERCENT" ? `${coupon.value}%` : money(coupon.value)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {coupon.used}/{coupon.usageLimit} used / min {money(coupon.minOrderValue)}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-border bg-paper p-6 shadow-sm">
            <Badge>Team</Badge>
            <h2 className="mt-3 font-serif text-3xl font-black">Coverage</h2>
            <div className="mt-5 grid gap-3">
              {store.staff.map((member) => (
                <article key={member.id} className="rounded-lg border border-border bg-cream p-4">
                  <div className="flex items-center gap-2">
                    <Users className="size-4 text-copper" />
                    <h3 className="font-black">{member.name}</h3>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {member.activity} / {member.shift}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <article className="rounded-lg border border-border bg-paper p-6 shadow-sm">
          <Truck className="size-6 text-copper" />
          <h2 className="mt-4 font-serif text-2xl font-black">Delivery zones</h2>
          <div className="mt-4 grid gap-2 text-sm">
            {store.deliveryZones.map((zone) => (
              <div key={zone.id} className="flex justify-between gap-3 rounded-md bg-cream px-3 py-2">
                <span className="font-bold">{zone.name}</span>
                <span className="text-muted">{money(zone.fee)} / {zone.etaMinutes} min</span>
              </div>
            ))}
          </div>
        </article>
        <article className="rounded-lg border border-border bg-paper p-6 shadow-sm">
          <CalendarDays className="size-6 text-copper" />
          <h2 className="mt-4 font-serif text-2xl font-black">Guest sentiment</h2>
          <p className="mt-3 text-4xl font-black text-copper">{averageRating.toFixed(1)}</p>
          <p className="mt-2 text-sm text-muted">{publishedReviews.length} published reviews</p>
        </article>
        <article className="rounded-lg border border-border bg-paper p-6 shadow-sm">
          <Settings className="size-6 text-copper" />
          <h2 className="mt-4 font-serif text-2xl font-black">Restaurant settings</h2>
          <p className="mt-3 text-sm leading-6 text-muted">{store.settings.address}</p>
          <p className="mt-2 text-sm font-bold text-copper">{store.settings.phone}</p>
        </article>
      </section>
    </main>
  );
}
