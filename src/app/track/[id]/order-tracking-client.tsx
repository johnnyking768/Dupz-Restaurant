"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import {
  Bike,
  Check,
  CheckCircle2,
  ChefHat,
  ClipboardCheck,
  Clock3,
  MapPin,
  PackageCheck,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Utensils,
  Wifi,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import type { Database, OrderStatus as SupabaseOrderStatus } from "@/lib/supabase/database.types";
import type { Order, OrderStatus } from "@/lib/types";
import { cn, money } from "@/lib/utils";
import {
  buildTrackingEvents,
  createTrackingEvent,
  formatOrderStatus,
  getVisibleSteps,
  isForwardStatus,
  nextDemoStatus,
  progressForStatus,
  type OrderTrackingEvent,
  type TrackingConnectionMode,
} from "@/lib/order-tracking";

type SupabaseOrderRow = Database["public"]["Tables"]["orders"]["Row"];
type SupabaseEventRow = Database["public"]["Tables"]["order_status_events"]["Row"];

const stepIcons: Record<OrderStatus, typeof ClipboardCheck> = {
  PLACED: ClipboardCheck,
  CONFIRMED: ShieldCheck,
  PREPARING: ChefHat,
  READY: PackageCheck,
  OUT_FOR_DELIVERY: Bike,
  COMPLETED: CheckCircle2,
  CANCELLED: RefreshCw,
};

const connectionCopy: Record<TrackingConnectionMode, string> = {
  connecting: "Connecting",
  supabase: "Live feed",
  demo: "Demo feed",
  offline: "Offline",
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

function hasPublicSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  return Boolean(
    url &&
      anonKey &&
      url.startsWith("https://") &&
      url.includes(".supabase.co") &&
      !url.includes("your-project-ref") &&
      !anonKey.startsWith("your-"),
  );
}

function toAppStatus(status: SupabaseOrderStatus): OrderStatus {
  return status.toUpperCase() as OrderStatus;
}

function patchOrderFromSupabase(order: Order, row: SupabaseOrderRow): Order {
  return {
    ...order,
    status: toAppStatus(row.status),
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    type: row.type.toUpperCase() as Order["type"],
    subtotal: row.subtotal,
    tax: row.tax,
    deliveryFee: row.delivery_fee,
    tip: row.tip,
    discount: row.discount,
    total: row.total,
    scheduledFor: row.scheduled_for,
    etaMinutes: row.eta_minutes,
    paymentStatus: row.payment_status.toUpperCase() as Order["paymentStatus"],
    paymentProvider: row.payment_provider.toUpperCase() as Order["paymentProvider"],
    updatedAt: row.updated_at,
    deliveryLocation:
      row.delivery_latitude !== null && row.delivery_longitude !== null
        ? {
            lat: row.delivery_latitude,
            lng: row.delivery_longitude,
            driverName: row.driver_name ?? "Delivery team",
          }
        : order.deliveryLocation,
  };
}

function eventFromSupabase(row: SupabaseEventRow, order: Order): OrderTrackingEvent {
  return {
    ...createTrackingEvent(order, toAppStatus(row.status), row.created_at),
    id: row.id,
    description: row.note ?? createTrackingEvent(order, toAppStatus(row.status)).description,
    actor: row.actor_role ? formatOrderStatus(row.actor_role.toUpperCase() as OrderStatus) : "DUPZ",
  };
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(value));
}

function fulfillmentLabel(order: Order) {
  if (order.type === "DELIVERY") return "Delivery";
  if (order.type === "PICKUP") return "Pickup";
  return "Dine in";
}

function mergeIncomingOrder(current: Order, incoming: Order) {
  if (!isForwardStatus(current.status, incoming.status)) {
    return {
      ...incoming,
      status: current.status,
      etaMinutes: current.etaMinutes,
      updatedAt: current.updatedAt,
      deliveryLocation: current.deliveryLocation,
    };
  }

  return incoming;
}

function appendEvent(events: OrderTrackingEvent[], event: OrderTrackingEvent) {
  if (events.some((item) => item.id === event.id || item.status === event.status)) {
    return events;
  }

  return [...events, event].sort(
    (left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime(),
  );
}

export function OrderTrackingClient({ initialOrder }: { initialOrder: Order }) {
  const [order, setOrder] = useState(initialOrder);
  const [events, setEvents] = useState<OrderTrackingEvent[]>(() => buildTrackingEvents(initialOrder));
  const [connectionMode, setConnectionMode] = useState<TrackingConnectionMode>(
    hasPublicSupabaseConfig() ? "connecting" : "demo",
  );
  const [lastUpdatedAt, setLastUpdatedAt] = useState(initialOrder.updatedAt);
  const steps = useMemo(() => getVisibleSteps(order.type), [order.type]);
  const activeIndex = progressForStatus(order.status);
  const progressPercent =
    order.status === "CANCELLED" ? 100 : Math.min(100, (activeIndex / (steps.length - 1)) * 100);
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!hasPublicSupabaseConfig()) {
      return;
    }

    const supabase = createBrowserClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );

    const channel = supabase
      .channel(`order-tracking:${initialOrder.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${initialOrder.id}`,
        },
        (payload) => {
          const row = payload.new as SupabaseOrderRow;
          setOrder((current) => {
            const next = mergeIncomingOrder(current, patchOrderFromSupabase(current, row));
            if (next.status !== current.status) {
              setEvents((currentEvents) =>
                appendEvent(currentEvents, createTrackingEvent(next, next.status, next.updatedAt)),
              );
            }
            setLastUpdatedAt(next.updatedAt);
            return next;
          });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "order_status_events",
          filter: `order_id=eq.${initialOrder.id}`,
        },
        (payload) => {
          const row = payload.new as SupabaseEventRow;
          setEvents((currentEvents) => appendEvent(currentEvents, eventFromSupabase(row, initialOrder)));
          setLastUpdatedAt(row.created_at);
        },
      )
      .subscribe((status) => {
        setConnectionMode(status === "SUBSCRIBED" ? "supabase" : "connecting");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [initialOrder]);

  useEffect(() => {
    if (hasPublicSupabaseConfig()) return;

    const source = new EventSource(`/api/orders/stream?id=${encodeURIComponent(initialOrder.id)}`);

    source.onmessage = (event) => {
      const data = JSON.parse(event.data) as { order?: Order; orders?: Order[] };
      const incoming = data.order ?? data.orders?.find((item) => item.id === initialOrder.id);
      if (!incoming) return;

      setOrder((current) => mergeIncomingOrder(current, incoming));
      setLastUpdatedAt(incoming.updatedAt);
    };

    source.onerror = () => {
      setConnectionMode("offline");
      source.close();
    };

    return () => source.close();
  }, [initialOrder.id]);

  useEffect(() => {
    if (hasPublicSupabaseConfig()) return;
    if (order.status === "COMPLETED" || order.status === "CANCELLED") return;

    const interval = window.setInterval(() => {
      setOrder((current) => {
        const status = nextDemoStatus(current.status);
        if (status === current.status) return current;

        const updatedAt = new Date().toISOString();
        const next: Order = {
          ...current,
          status,
          updatedAt,
          etaMinutes: Math.max(0, current.etaMinutes - 5),
          deliveryLocation:
            current.type === "DELIVERY"
              ? {
                  lat: (current.deliveryLocation?.lat ?? 38.9072) + 0.002,
                  lng: (current.deliveryLocation?.lng ?? -77.0369) + 0.002,
                  driverName: current.deliveryLocation?.driverName ?? "Andre",
                }
              : current.deliveryLocation,
        };

        setEvents((currentEvents) =>
          appendEvent(currentEvents, createTrackingEvent(next, status, updatedAt)),
        );
        setLastUpdatedAt(updatedAt);
        return next;
      });
    }, 8000);

    return () => window.clearInterval(interval);
  }, [order.status]);

  return (
    <main className="section-shell py-10 sm:py-14">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start">
        <div className="rounded-md border border-border bg-charcoal p-5 text-cream shadow-strong sm:p-6 lg:p-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
            <div>
              <Badge className="border-gold/40 bg-gold/15 text-gold">Order tracking</Badge>
              <h1 className="mt-5 font-serif text-4xl font-black text-white sm:text-5xl">
                {order.id}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-cream/70 sm:text-base">
                {formatOrderStatus(order.status)} for {order.customerName}. Estimated handoff is{" "}
                {order.etaMinutes} minutes.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 md:justify-end">
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-black uppercase",
                  connectionMode === "supabase"
                    ? "border-success/35 bg-success/15 text-cream"
                    : "border-white/15 bg-white/10 text-cream/80",
                )}
              >
                <Wifi className="size-3.5" />
                {connectionCopy[connectionMode]}
              </span>
              <span
                className={cn(
                  "inline-flex rounded-full border px-3 py-1 text-xs font-black uppercase",
                  statusStyles[order.status],
                )}
              >
                {formatOrderStatus(order.status)}
              </span>
            </div>
          </div>

          <div className="mt-8 rounded-md border border-white/10 bg-white/8 p-4 sm:p-5">
            <div className="relative">
              <div className="absolute left-6 right-6 top-6 hidden h-1 rounded-full bg-white/10 md:block">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-700",
                    order.status === "CANCELLED" ? "bg-danger" : "bg-gold",
                  )}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-6">
                {steps.map((step, index) => {
                  const Icon = stepIcons[step.status];
                  const reached =
                    order.status !== "CANCELLED" && index <= progressForStatus(order.status);
                  const current = step.status === order.status;

                  return (
                    <div key={step.status} className="relative flex gap-3 md:block">
                      <div
                        className={cn(
                          "grid size-12 place-items-center rounded-full border text-sm transition-colors",
                          reached
                            ? "border-gold bg-gold text-charcoal"
                            : "border-white/15 bg-charcoal-2 text-cream/45",
                          current && "ring-4 ring-gold/20",
                        )}
                      >
                        {reached && !current ? <Check className="size-5" /> : <Icon className="size-5" />}
                      </div>
                      <div className="min-w-0 md:mt-4">
                        <p
                          className={cn(
                            "text-sm font-black",
                            reached ? "text-white" : "text-cream/45",
                          )}
                        >
                          {step.shortLabel}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-cream/55">{step.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <aside className="rounded-md border border-border bg-paper p-5 shadow-soft">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase text-muted">Estimated handoff</p>
              <p className="mt-1 font-serif text-3xl font-black">{order.etaMinutes} min</p>
            </div>
            <Clock3 className="size-9 text-copper" />
          </div>
          <dl className="mt-5 grid gap-3 text-sm">
            <div className="flex justify-between gap-4 border-t border-border pt-3">
              <dt className="text-muted">Fulfillment</dt>
              <dd className="font-bold">{fulfillmentLabel(order)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-border pt-3">
              <dt className="text-muted">Items</dt>
              <dd className="font-bold">{itemCount}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-border pt-3">
              <dt className="text-muted">Payment</dt>
              <dd className="font-bold">{formatOrderStatus(order.paymentStatus as OrderStatus)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-border pt-3">
              <dt className="text-muted">Last update</dt>
              <dd className="font-bold">{formatDateTime(lastUpdatedAt)}</dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-col gap-2">
            <ButtonLink href="/menu" variant="secondary" icon={<ShoppingBag className="size-4" />}>
              Reorder
            </ButtonLink>
            <ButtonLink href="/account" variant="ghost">
              Account
            </ButtonLink>
          </div>
        </aside>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <div className="rounded-md border border-border bg-paper p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-3">
            <MapPin className="size-5 text-copper" />
            <h2 className="font-serif text-2xl font-black">Order details</h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-md border border-border bg-cream p-4">
              <p className="text-xs font-black uppercase text-muted">Customer</p>
              <p className="mt-1 font-bold">{order.customerName}</p>
              <p className="mt-1 text-sm text-muted">{order.customerEmail}</p>
            </div>
            <div className="rounded-md border border-border bg-cream p-4">
              <p className="text-xs font-black uppercase text-muted">Scheduled for</p>
              <p className="mt-1 font-bold">{formatDateTime(order.scheduledFor)}</p>
              <p className="mt-1 text-sm text-muted">{fulfillmentLabel(order)} window</p>
            </div>
          </div>

          <div className="mt-4 rounded-md border border-border bg-cream p-4">
            <p className="text-xs font-black uppercase text-muted">
              {order.type === "DELIVERY" ? "Delivery address" : "Handoff"}
            </p>
            <p className="mt-1 font-bold">
              {order.address
                ? `${order.address.line1}, ${order.address.city}, ${order.address.state} ${order.address.postalCode}`
                : "DUPZ front counter"}
            </p>
          </div>

          <div className="mt-4 grid min-h-64 place-items-center overflow-hidden rounded-md border border-charcoal/10 bg-charcoal text-cream">
            <div className="w-full p-5">
              <div className="relative h-52 rounded-md border border-white/10 bg-white/8">
                <div className="absolute left-8 right-8 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/12" />
                <div className="absolute left-8 top-1/2 size-4 -translate-y-1/2 rounded-full bg-gold" />
                <div className="absolute right-8 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-copper text-white">
                  {order.type === "DELIVERY" ? (
                    <Truck className="size-5" />
                  ) : (
                    <Utensils className="size-5" />
                  )}
                </div>
                <div className="absolute bottom-4 left-4 rounded-md bg-charcoal/85 px-3 py-2">
                  <p className="text-xs font-black uppercase text-cream/60">
                    {order.deliveryLocation?.driverName ?? "DUPZ team"}
                  </p>
                  <p className="mt-1 text-sm font-bold">
                    {order.deliveryLocation
                      ? `${order.deliveryLocation.lat.toFixed(4)}, ${order.deliveryLocation.lng.toFixed(4)}`
                      : "Preparing handoff"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-border bg-paper p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-3">
            <ReceiptText className="size-5 text-copper" />
            <h2 className="font-serif text-2xl font-black">Receipt</h2>
          </div>

          <div className="mt-5 grid gap-4">
            {order.items.map((item) => (
              <div key={item.id} className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] gap-4 border-b border-border pb-4">
                <Image
                  src={item.image}
                  alt=""
                  width={144}
                  height={144}
                  className="size-[4.5rem] rounded-md object-cover"
                />
                <div className="min-w-0">
                  <p className="font-black">{item.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    {item.quantity} x {money(item.price)}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {[
                      item.customizations.size,
                      item.customizations.spiceLevel,
                      ...item.customizations.extras,
                    ]
                      .filter(Boolean)
                      .join(" / ")}
                  </p>
                </div>
                <p className="text-sm font-black">{money(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <dl className="mt-5 grid gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-bold">{money(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Discount</dt>
              <dd className="font-bold">-{money(order.discount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery fee</dt>
              <dd className="font-bold">{money(order.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Tax</dt>
              <dd className="font-bold">{money(order.tax)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Tip</dt>
              <dd className="font-bold">{money(order.tip)}</dd>
            </div>
            <div className="mt-2 flex justify-between border-t border-border pt-3 text-lg">
              <dt className="font-black">Total</dt>
              <dd className="font-black text-copper">{money(order.total)}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="mt-6 rounded-md border border-border bg-paper p-5 shadow-soft sm:p-6">
        <div className="flex items-center gap-3">
          <Clock3 className="size-5 text-copper" />
          <h2 className="font-serif text-2xl font-black">Status timeline</h2>
        </div>
        <div className="mt-5 grid gap-4">
          {events.map((event) => {
            const Icon = stepIcons[event.status];

            return (
              <div key={event.id} className="grid gap-3 border-b border-border pb-4 sm:grid-cols-[2.75rem_minmax(0,1fr)_9rem]">
                <div className="grid size-11 place-items-center rounded-full bg-copper/10 text-copper">
                  <Icon className="size-5" />
                </div>
                <div>
                  <p className="font-black">{event.title}</p>
                  <p className="mt-1 text-sm text-muted">{event.description}</p>
                  <p className="mt-2 text-xs font-bold uppercase text-muted">{event.actor}</p>
                </div>
                <time className="text-sm font-bold text-muted sm:text-right">
                  {formatDateTime(event.createdAt)}
                </time>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
