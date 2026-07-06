import {
  BellRing,
  ChefHat,
  CircleCheck,
  Clock3,
  Flame,
  PackageCheck,
  Utensils,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { kitchenRoles } from "@/lib/auth/roles";
import { requirePageRole } from "@/lib/auth/server";
import { getStore } from "@/lib/server-store";
import type { Order, OrderStatus } from "@/lib/types";
import { money } from "@/lib/utils";

export const metadata = {
  title: "Kitchen Display",
  description: "Prep-focused DUPZ RESTAURANT kitchen order queue.",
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

const queueStatuses: OrderStatus[] = ["PLACED", "CONFIRMED", "PREPARING", "READY"];

function formatAge(value: string) {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 60000));
  return `${minutes} min ago`;
}

function prepEstimate(order: Order) {
  const store = getStore();
  return order.items.reduce((sum, item) => {
    const menuItem = store.menuItems.find((candidate) => candidate.id === item.menuItemId);
    return sum + (menuItem?.prepMinutes ?? 15) * item.quantity;
  }, 0);
}

export default async function KitchenPage() {
  await requirePageRole(kitchenRoles, "/kitchen");

  const store = getStore();
  const queue = store.orders.filter((order) => queueStatuses.includes(order.status));
  const ready = store.orders.filter((order) => order.status === "READY");
  const preparing = store.orders.filter((order) => order.status === "PREPARING");
  const nextUp = store.orders.filter((order) => ["PLACED", "CONFIRMED"].includes(order.status));

  const lanes = [
    { title: "New", statuses: ["PLACED", "CONFIRMED"] as OrderStatus[], icon: BellRing },
    { title: "Cooking", statuses: ["PREPARING"] as OrderStatus[], icon: Flame },
    { title: "Ready", statuses: ["READY"] as OrderStatus[], icon: CircleCheck },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <section className="rounded-lg border border-border bg-charcoal p-6 text-cream shadow-sm">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Badge className="border-gold/40 bg-gold/15 text-gold">Kitchen</Badge>
            <h1 className="mt-5 font-serif text-5xl font-black text-white">Fire line display</h1>
            <p className="mt-4 max-w-2xl text-cream/70">
              Prep cards organized by ticket state, item count, timing, fulfillment type, and kitchen
              notes.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/admin" variant="secondary" className="border-white/20 bg-white/10 text-white hover:bg-white/15">
              Admin dashboard
            </ButtonLink>
            <ButtonLink href="/menu">Menu reference</ButtonLink>
          </div>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Queue", value: queue.length.toString(), icon: Utensils },
            { label: "Cooking", value: preparing.length.toString(), icon: Flame },
            { label: "Ready", value: ready.length.toString(), icon: PackageCheck },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <article key={stat.label} className="rounded-lg border border-white/10 bg-white/8 p-4">
                <Icon className="size-5 text-gold" />
                <p className="mt-3 text-xs font-bold uppercase text-cream/55">{stat.label}</p>
                <p className="mt-1 text-3xl font-black text-white">{stat.value}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-8 grid gap-5 lg:grid-cols-3">
        {lanes.map((lane) => {
          const Icon = lane.icon;
          const laneOrders = store.orders.filter((order) => lane.statuses.includes(order.status));

          return (
            <div key={lane.title} className="rounded-lg border border-border bg-paper p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Icon className="size-5 text-copper" />
                  <h2 className="font-serif text-2xl font-black">{lane.title}</h2>
                </div>
                <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-black text-muted">
                  {laneOrders.length}
                </span>
              </div>

              <div className="mt-5 grid gap-4">
                {laneOrders.map((order) => (
                  <article key={order.id} className="rounded-lg border border-border bg-cream p-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start lg:flex-col xl:flex-row">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif text-2xl font-black">{order.id}</h3>
                          <span className={`rounded-full border px-2.5 py-1 text-xs font-black ${statusStyles[order.status]}`}>
                            {order.status.replaceAll("_", " ")}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-muted">
                          {order.customerName} / {order.type.replace("_", " ")}
                        </p>
                      </div>
                      <div className="rounded-md bg-paper px-3 py-2 text-sm font-black text-copper">
                        {prepEstimate(order)} min prep
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="rounded-md bg-paper p-3">
                          <div className="flex justify-between gap-3">
                            <p className="font-black">
                              {item.quantity}x {item.name}
                            </p>
                            <p className="text-sm font-bold text-muted">{money(item.price)}</p>
                          </div>
                          <p className="mt-1 text-sm text-muted">
                            {item.customizations.size} / {item.customizations.spiceLevel}
                            {item.customizations.extras.length ? ` / ${item.customizations.extras.join(", ")}` : ""}
                          </p>
                          {item.customizations.instructions && (
                            <p className="mt-2 rounded-md bg-gold/10 px-3 py-2 text-sm font-bold text-copper">
                              {item.customizations.instructions}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 grid gap-2 rounded-md bg-paper p-3 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-muted">
                          <Clock3 className="size-4 text-copper" />
                          Ticket age
                        </span>
                        <span className="font-black">{formatAge(order.createdAt)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-muted">Payment</span>
                        <span className="font-black">{order.paymentStatus}</span>
                      </div>
                    </div>
                  </article>
                ))}

                {!laneOrders.length && (
                  <div className="rounded-lg border border-dashed border-border bg-cream p-6 text-center">
                    <ChefHat className="mx-auto size-8 text-copper" />
                    <p className="mt-3 text-sm font-bold text-muted">No tickets in this lane.</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <section className="mt-8 rounded-lg border border-border bg-paper p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge>Prep planning</Badge>
            <h2 className="mt-3 font-serif text-3xl font-black">Next up</h2>
          </div>
          <p className="text-sm font-bold text-muted">{nextUp.length} tickets waiting for fire</p>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {nextUp.map((order) => (
            <article key={order.id} className="rounded-lg border border-border bg-cream p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-serif text-xl font-black">{order.id}</h3>
                <span className="text-sm font-black text-copper">{prepEstimate(order)} min</span>
              </div>
              <p className="mt-2 text-sm text-muted">
                {order.items.reduce((sum, item) => sum + item.quantity, 0)} items / {order.type.replace("_", " ")}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {order.items.map((item) => (
                  <span key={item.id} className="rounded-full bg-paper px-2.5 py-1 text-xs font-bold text-muted">
                    {item.quantity}x {item.name}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
