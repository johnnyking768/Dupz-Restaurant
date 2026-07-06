import type { Order, OrderStatus, OrderType } from "@/lib/types";

export type TrackingConnectionMode = "connecting" | "supabase" | "demo" | "offline";

export type OrderTrackingEvent = {
  id: string;
  status: OrderStatus;
  title: string;
  description: string;
  createdAt: string;
  actor: string;
};

export type TrackingStep = {
  status: OrderStatus;
  shortLabel: string;
  title: string;
  description: string;
};

export const trackingSteps: TrackingStep[] = [
  {
    status: "PLACED",
    shortLabel: "Placed",
    title: "Order received",
    description: "Your ticket is in the queue.",
  },
  {
    status: "CONFIRMED",
    shortLabel: "Confirmed",
    title: "Confirmed",
    description: "The team accepted the order.",
  },
  {
    status: "PREPARING",
    shortLabel: "Preparing",
    title: "In the kitchen",
    description: "The line is firing your items.",
  },
  {
    status: "READY",
    shortLabel: "Ready",
    title: "Ready",
    description: "The order is packed and checked.",
  },
  {
    status: "OUT_FOR_DELIVERY",
    shortLabel: "On the way",
    title: "Handoff",
    description: "The order has left the pass.",
  },
  {
    status: "COMPLETED",
    shortLabel: "Complete",
    title: "Complete",
    description: "The order is closed.",
  },
];

export const statusRank: Record<OrderStatus, number> = {
  PLACED: 0,
  CONFIRMED: 1,
  PREPARING: 2,
  READY: 3,
  OUT_FOR_DELIVERY: 4,
  COMPLETED: 5,
  CANCELLED: -1,
};

const statusCopy: Record<OrderStatus, { title: string; actor: string; description: string }> = {
  PLACED: {
    title: "Order placed",
    actor: "Guest",
    description: "Payment details and items were received.",
  },
  CONFIRMED: {
    title: "Order confirmed",
    actor: "Front of house",
    description: "The team reviewed the ticket and confirmed timing.",
  },
  PREPARING: {
    title: "Prep started",
    actor: "Kitchen",
    description: "Your dishes are being prepared and packed.",
  },
  READY: {
    title: "Quality check complete",
    actor: "Expo",
    description: "The order is ready for handoff.",
  },
  OUT_FOR_DELIVERY: {
    title: "Out for delivery",
    actor: "Delivery",
    description: "The driver has picked up the order.",
  },
  COMPLETED: {
    title: "Order completed",
    actor: "DUPZ",
    description: "The order has been delivered or collected.",
  },
  CANCELLED: {
    title: "Order cancelled",
    actor: "DUPZ",
    description: "This order is no longer active.",
  },
};

const demoStatusFlow: OrderStatus[] = [
  "PLACED",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "COMPLETED",
];

export function formatOrderStatus(status: OrderStatus) {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function getVisibleSteps(type: OrderType) {
  if (type === "DELIVERY") return trackingSteps;

  return trackingSteps.map((step) => {
    if (step.status !== "OUT_FOR_DELIVERY") return step;

    return {
      ...step,
      shortLabel: type === "PICKUP" ? "Pickup" : "Served",
      title: type === "PICKUP" ? "Pickup handoff" : "Served",
      description:
        type === "PICKUP"
          ? "The bag is handed to the guest."
          : "The order is served at the table.",
    };
  });
}

export function progressForStatus(status: OrderStatus) {
  if (status === "CANCELLED") return 0;
  return Math.max(0, statusRank[status]);
}

export function isForwardStatus(current: OrderStatus, next: OrderStatus) {
  if (next === "CANCELLED") return true;
  if (current === "CANCELLED") return false;
  return statusRank[next] >= statusRank[current];
}

export function createTrackingEvent(
  order: Pick<Order, "id" | "type">,
  status: OrderStatus,
  createdAt = new Date().toISOString(),
): OrderTrackingEvent {
  const copy = statusCopy[status];
  const description =
    status === "OUT_FOR_DELIVERY" && order.type !== "DELIVERY"
      ? order.type === "PICKUP"
        ? "The order moved to pickup handoff."
        : "The order moved to table service."
      : copy.description;

  return {
    id: `${order.id}-${status}-${createdAt}`,
    status,
    title: copy.title,
    description,
    createdAt,
    actor: copy.actor,
  };
}

export function buildTrackingEvents(order: Order): OrderTrackingEvent[] {
  if (order.status === "CANCELLED") {
    return [
      createTrackingEvent(order, "PLACED", order.createdAt),
      createTrackingEvent(order, "CANCELLED", order.updatedAt),
    ];
  }

  const activeRank = progressForStatus(order.status);
  const createdAt = new Date(order.createdAt).getTime();

  return demoStatusFlow
    .filter((status) => statusRank[status] <= activeRank)
    .map((status, index) =>
      createTrackingEvent(
        order,
        status,
        new Date(createdAt + index * 5 * 60 * 1000).toISOString(),
      ),
    );
}

export function nextDemoStatus(status: OrderStatus): OrderStatus {
  if (status === "CANCELLED" || status === "COMPLETED") return status;
  const index = demoStatusFlow.indexOf(status);
  if (index < 0) return "CONFIRMED";
  return demoStatusFlow[Math.min(index + 1, demoStatusFlow.length - 1)];
}

export function createPlaceholderOrder(id: string): Order {
  const createdAt = new Date(Date.now() - 8 * 60 * 1000).toISOString();
  const updatedAt = new Date(Date.now() - 2 * 60 * 1000).toISOString();

  return {
    id,
    userId: "usr-demo-tracking",
    customerName: "Guest Diner",
    customerEmail: "guest@dupz.test",
    type: "DELIVERY",
    status: "CONFIRMED",
    items: [
      {
        id: "oi-demo-1",
        menuItemId: "mi-008",
        name: "Short Rib Ofada",
        quantity: 1,
        price: 32000,
        image:
          "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=82",
        customizations: {
          size: "Regular",
          extras: ["Extra greens"],
          spiceLevel: "Medium",
        },
      },
      {
        id: "oi-demo-2",
        menuItemId: "mi-026",
        name: "Hibiscus Ginger Spritz",
        quantity: 2,
        price: 8000,
        image:
          "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1400&q=82",
        customizations: {
          size: "Regular",
          extras: [],
          spiceLevel: "None",
        },
      },
    ],
    subtotal: 48000,
    tax: 4800,
    deliveryFee: 4000,
    tip: 7000,
    discount: 5000,
    total: 58800,
    couponCode: "DUPZ10",
    address: {
      id: "addr-demo",
      label: "Delivery",
      line1: "128 Ember Lane",
      city: "Washington",
      state: "DC",
      postalCode: "20001",
    },
    scheduledFor: new Date(Date.now() + 20 * 60 * 1000).toISOString(),
    etaMinutes: 22,
    createdAt,
    updatedAt,
    paymentStatus: "PAID",
    paymentProvider: "DEMO",
    deliveryLocation: {
      lat: 38.9072,
      lng: -77.0369,
      driverName: "Andre",
    },
  };
}
