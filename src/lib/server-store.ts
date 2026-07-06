import {
  chatSessions,
  coupons,
  deliveryZones,
  demoOrders,
  demoReservations,
  demoUsers,
  menuItems,
  reviews,
  settings,
  staff,
  tables,
} from "./data";
import type {
  ChatMessage,
  ChatSession,
  Coupon,
  MenuItem,
  Order,
  OrderStatus,
  Reservation,
  RestaurantSettings,
  User,
} from "./types";
import { nowIso, slugify, uid } from "./utils";

type Store = {
  menuItems: MenuItem[];
  users: User[];
  orders: Order[];
  reservations: Reservation[];
  coupons: Coupon[];
  chatSessions: ChatSession[];
  tables: typeof tables;
  reviews: typeof reviews;
  staff: typeof staff;
  deliveryZones: typeof deliveryZones;
  settings: RestaurantSettings;
};

const globalStore = globalThis as typeof globalThis & { dupzStore?: Store };

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function getStore(): Store {
  if (!globalStore.dupzStore) {
    globalStore.dupzStore = {
      menuItems: clone(menuItems),
      users: clone(demoUsers),
      orders: clone(demoOrders),
      reservations: clone(demoReservations),
      coupons: clone(coupons),
      chatSessions: clone(chatSessions),
      tables: clone(tables),
      reviews: clone(reviews),
      staff: clone(staff),
      deliveryZones: clone(deliveryZones),
      settings: clone(settings),
    };
  }

  return globalStore.dupzStore;
}

export function publicStoreSnapshot() {
  const store = getStore();
  return {
    menuItems: store.menuItems,
    orders: store.orders,
    reservations: store.reservations,
    coupons: store.coupons,
    chatSessions: store.chatSessions,
    tables: store.tables,
    reviews: store.reviews,
    staff: store.staff,
    deliveryZones: store.deliveryZones,
    settings: store.settings,
    users: store.users.map(({ password, ...user }) => {
      void password;
      return user;
    }),
  };
}

export function findUserByEmail(email: string) {
  return getStore().users.find((user) => user.email.toLowerCase() === email.toLowerCase());
}

export function findUserById(id: string) {
  return getStore().users.find((user) => user.id === id);
}

export function updateUserPasswordFromReset(input: {
  email: string;
  token: string;
  password: string;
}) {
  const user = findUserByEmail(input.email);
  if (!user || input.token !== `reset-${user.id}`) return null;
  user.password = input.password;
  return user;
}

export function addUser(input: Pick<User, "name" | "email" | "phone" | "password">) {
  const store = getStore();
  const user: User = {
    id: uid("usr").toLowerCase(),
    name: input.name,
    email: input.email.toLowerCase(),
    phone: input.phone,
    role: "CUSTOMER",
    avatar: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=400&q=80",
    loyaltyPoints: 0,
    tier: "Bronze",
    password: input.password,
    addresses: [],
    notificationPrefs: { orderUpdates: true, promos: true, reservationReminders: true },
  };
  store.users.unshift(user);
  return user;
}

export function addOrder(order: Order) {
  getStore().orders.unshift(order);
  return order;
}

export function updateOrderStatus(orderId: string, status: OrderStatus) {
  const order = getStore().orders.find((item) => item.id === orderId);
  if (!order) return null;
  order.status = status;
  order.updatedAt = nowIso();
  if (status === "OUT_FOR_DELIVERY") {
    order.deliveryLocation = {
      lat: 38.9072 + Math.random() / 100,
      lng: -77.0369 + Math.random() / 100,
      driverName: order.deliveryLocation?.driverName ?? "Andre",
    };
  }
  return order;
}

export function addReservation(input: Omit<Reservation, "id" | "createdAt" | "status" | "tableId">) {
  const store = getStore();
  const table =
    store.tables.find((candidate) => {
      const alreadyBooked = store.reservations.some(
        (reservation) =>
          reservation.tableId === candidate.id &&
          reservation.date === input.date &&
          reservation.time === input.time &&
          reservation.status !== "CANCELLED",
      );
      return candidate.capacity >= input.partySize && !alreadyBooked;
    }) ?? store.tables.find((candidate) => candidate.capacity >= input.partySize);

  if (!table) return null;

  const reservation: Reservation = {
    ...input,
    id: uid("RSV"),
    tableId: table.id,
    status: "CONFIRMED",
    createdAt: nowIso(),
  };
  store.reservations.unshift(reservation);
  return reservation;
}

export function updateReservation(id: string, patch: Partial<Reservation>) {
  const reservation = getStore().reservations.find((item) => item.id === id);
  if (!reservation) return null;
  Object.assign(reservation, patch);
  return reservation;
}

export function addMenuItem(input: Partial<MenuItem>) {
  const item: MenuItem = {
    id: uid("mi").toLowerCase(),
    name: input.name ?? "New Dish",
    slug: slugify(input.name ?? "new-dish"),
    category: input.category ?? "Mains",
    description: input.description ?? "Chef's seasonal addition.",
    longDescription: input.longDescription ?? input.description ?? "Chef's seasonal addition.",
    price: Number(input.price ?? 18000),
    rating: Number(input.rating ?? 4.7),
    reviews: Number(input.reviews ?? 0),
    image:
      input.image ??
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=82",
    ingredients: input.ingredients ?? ["seasonal"],
    dietary: input.dietary ?? [],
    calories: Number(input.calories ?? 500),
    popular: Boolean(input.popular),
    featured: Boolean(input.featured),
    new: Boolean(input.new),
    available: input.available ?? true,
    spiceLevel: input.spiceLevel ?? 0,
    prepMinutes: Number(input.prepMinutes ?? 15),
  };
  getStore().menuItems.unshift(item);
  return item;
}

export function updateMenuItem(id: string, patch: Partial<MenuItem>) {
  const item = getStore().menuItems.find((candidate) => candidate.id === id);
  if (!item) return null;
  Object.assign(item, {
    ...patch,
    price: patch.price === undefined ? item.price : Number(patch.price),
    slug: patch.name ? slugify(patch.name) : item.slug,
  });
  return item;
}

export function deleteMenuItem(id: string) {
  const store = getStore();
  const before = store.menuItems.length;
  store.menuItems = store.menuItems.filter((item) => item.id !== id);
  return store.menuItems.length < before;
}

export function addCoupon(input: Partial<Coupon>) {
  const coupon: Coupon = {
    id: uid("cp").toLowerCase(),
    code: String(input.code ?? "NEWCODE").toUpperCase(),
    type: input.type ?? "PERCENT",
    value: Number(input.value ?? 10),
    expiresAt: input.expiresAt ?? "2026-12-31",
    usageLimit: Number(input.usageLimit ?? 100),
    used: Number(input.used ?? 0),
    minOrderValue: Number(input.minOrderValue ?? 25000),
    active: input.active ?? true,
  };
  getStore().coupons.unshift(coupon);
  return coupon;
}

export function updateSettings(patch: Partial<RestaurantSettings>) {
  const store = getStore();
  store.settings = { ...store.settings, ...patch };
  return store.settings;
}

export function addChatMessage(sessionId: string, message: ChatSession["messages"][number]) {
  const store = getStore();
  const session = store.chatSessions.find((item) => item.id === sessionId);
  if (!session) return null;
  session.messages.push(message);
  session.status = "OPEN";
  session.updatedAt = nowIso();
  return session;
}

export function updateChatSession(
  sessionId: string,
  patch: Partial<Pick<ChatSession, "assignedAgent" | "status">>,
) {
  const session = getStore().chatSessions.find((item) => item.id === sessionId);
  if (!session) return null;

  Object.assign(session, patch, { updatedAt: nowIso() });
  return session;
}

export function addChatMessages(sessionId: string, messages: ChatMessage[]) {
  const store = getStore();
  const session = store.chatSessions.find((item) => item.id === sessionId);
  if (!session) return null;

  session.messages.push(...messages);
  session.status = "OPEN";
  session.updatedAt = nowIso();
  return session;
}

export function startChat(input: { userId?: string; customerName: string; email: string; body: string }) {
  const session: ChatSession = {
    id: uid("chat").toLowerCase(),
    userId: input.userId ?? "guest",
    customerName: input.customerName,
    email: input.email,
    status: "WAITING",
    updatedAt: nowIso(),
    messages: [
      {
        id: uid("msg").toLowerCase(),
        sender: "CUSTOMER",
        senderName: input.customerName,
        body: input.body,
        createdAt: nowIso(),
      },
      {
        id: uid("msg").toLowerCase(),
        sender: "BOT",
        senderName: "DUPZ Concierge",
        body: "Thanks for reaching DUPZ. A live agent can reply from the dashboard; meanwhile, I can help with hours, reservations, and order status.",
        createdAt: nowIso(),
      },
    ],
  };
  getStore().chatSessions.unshift(session);
  return session;
}
