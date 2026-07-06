export type Role = "CUSTOMER" | "KITCHEN" | "STAFF" | "MANAGER" | "ADMIN";

export type OrderStatus =
  | "PLACED"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

export type OrderType = "DELIVERY" | "PICKUP" | "DINE_IN";

export type ReservationStatus = "PENDING" | "CONFIRMED" | "SEATED" | "COMPLETED" | "CANCELLED";

export type MenuItem = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  longDescription: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  ingredients: string[];
  dietary: string[];
  calories: number;
  popular?: boolean;
  featured?: boolean;
  new?: boolean;
  available?: boolean;
  spiceLevel?: 0 | 1 | 2 | 3;
  prepMinutes: number;
};

export type Address = {
  id: string;
  label: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  default?: boolean;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone: string;
  avatar: string;
  loyaltyPoints: number;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum";
  password: string;
  addresses: Address[];
  notificationPrefs: {
    orderUpdates: boolean;
    promos: boolean;
    reservationReminders: boolean;
  };
};

export type OrderItem = {
  id: string;
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
  customizations: {
    size: string;
    extras: string[];
    spiceLevel: string;
    instructions?: string;
  };
};

export type Order = {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  type: OrderType;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  tip: number;
  discount: number;
  total: number;
  couponCode?: string;
  address?: Address;
  scheduledFor: string;
  etaMinutes: number;
  createdAt: string;
  updatedAt: string;
  paymentStatus: "PENDING" | "PAID" | "REFUNDED";
  paymentProvider: "STRIPE" | "DEMO";
  deliveryLocation?: {
    lat: number;
    lng: number;
    driverName: string;
  };
};

export type Table = {
  id: string;
  name: string;
  capacity: number;
  zone: "Window" | "Patio" | "Chef Counter" | "Dining Room" | "Private";
};

export type Reservation = {
  id: string;
  userId: string;
  customerName: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  partySize: number;
  tableId: string;
  status: ReservationStatus;
  requests?: string;
  createdAt: string;
};

export type Coupon = {
  id: string;
  code: string;
  type: "PERCENT" | "FLAT";
  value: number;
  expiresAt: string;
  usageLimit: number;
  used: number;
  minOrderValue: number;
  active: boolean;
};

export type Review = {
  id: string;
  userId: string;
  customerName: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
  status: "PUBLISHED" | "PENDING" | "REMOVED";
  response?: string;
};

export type StaffMember = {
  id: string;
  name: string;
  role: Role;
  email: string;
  phone: string;
  shift: string;
  activity: string;
};

export type DeliveryZone = {
  id: string;
  name: string;
  fee: number;
  etaMinutes: number;
  minimumOrder: number;
};

export type ChatMessage = {
  id: string;
  sender: "CUSTOMER" | "AGENT" | "BOT";
  senderName: string;
  body: string;
  createdAt: string;
};

export type ChatSession = {
  id: string;
  userId: string;
  customerName: string;
  email: string;
  status: "OPEN" | "WAITING" | "CLOSED";
  assignedAgent?: string;
  messages: ChatMessage[];
  updatedAt: string;
};

export type RestaurantSettings = {
  name: string;
  phone: string;
  email: string;
  address: string;
  hours: Record<string, string>;
  taxRate: number;
  deliveryRadiusMiles: number;
  mapEmbed: string;
};
