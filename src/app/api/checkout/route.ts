import { NextResponse, type NextRequest } from "next/server";
import { addOrder, getStore } from "@/lib/server-store";
import type { Address, Order, OrderItem, OrderType } from "@/lib/types";
import { nowIso, uid } from "@/lib/utils";

type CheckoutBody = {
  cart: Array<{
    id: string;
    menuItemId: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
    customizations: OrderItem["customizations"];
  }>;
  customer?: { id?: string; name?: string; email?: string };
  type: OrderType;
  address?: Address;
  couponCode?: string;
  tip?: number;
  scheduledFor?: string;
};

export async function POST(request: NextRequest) {
  const body = (await request.json()) as CheckoutBody;
  if (!body.cart?.length) return NextResponse.json({ error: "Cart is empty" }, { status: 400 });

  const store = getStore();
  const subtotal = body.cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const coupon = body.couponCode
    ? store.coupons.find((item) => item.code === body.couponCode?.toUpperCase() && item.active)
    : undefined;
  const discount =
    coupon && subtotal >= coupon.minOrderValue
      ? coupon.type === "PERCENT"
        ? subtotal * (coupon.value / 100)
        : coupon.value
      : 0;
  const deliveryFee = body.type === "DELIVERY" ? store.deliveryZones[0]?.fee ?? 4000 : 0;
  const tax = (subtotal - discount) * store.settings.taxRate;
  const tip = Number(body.tip ?? 0);
  const total = subtotal - discount + deliveryFee + tax + tip;
  const customer = body.customer ?? {};
  const user = customer.id ? store.users.find((item) => item.id === customer.id) : undefined;

  const order: Order = {
    id: uid("DUPZ"),
    userId: user?.id ?? "usr-customer",
    customerName: customer.name ?? user?.name ?? "Guest Diner",
    customerEmail: customer.email ?? user?.email ?? "guest@dupz.test",
    type: body.type,
    status: process.env.STRIPE_SECRET_KEY ? "PLACED" : "CONFIRMED",
    items: body.cart.map((line) => ({
      id: uid("oi").toLowerCase(),
      menuItemId: line.menuItemId,
      name: line.name,
      quantity: line.quantity,
      price: line.price,
      image: line.image,
      customizations: line.customizations,
    })),
    subtotal,
    tax,
    deliveryFee,
    tip,
    discount,
    total,
    couponCode: coupon?.code,
    address: body.address,
    scheduledFor: body.scheduledFor ?? new Date(Date.now() + 20 * 60 * 1000).toISOString(),
    etaMinutes: body.type === "DELIVERY" ? 28 : 18,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    paymentStatus: process.env.STRIPE_SECRET_KEY ? "PENDING" : "PAID",
    paymentProvider: process.env.STRIPE_SECRET_KEY ? "STRIPE" : "DEMO",
  };

  addOrder(order);
  if (coupon) coupon.used += 1;

  if (process.env.STRIPE_SECRET_KEY) {
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const origin = process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: order.customerEmail,
      success_url: `${origin}/order/${order.id}`,
      cancel_url: `${origin}/checkout?cancelled=1`,
      metadata: { orderId: order.id },
      line_items: order.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "ngn",
          unit_amount: Math.round(item.price * 100),
          product_data: { name: item.name, images: [item.image] },
        },
      })),
    });
    return NextResponse.json({ order, checkoutUrl: session.url });
  }

  return NextResponse.json({ order, checkoutUrl: `/order/${order.id}` });
}
