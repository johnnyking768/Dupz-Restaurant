import { OrderTrackingClient } from "@/app/track/[id]/order-tracking-client";
import { createPlaceholderOrder } from "@/lib/order-tracking";
import { getStore } from "@/lib/server-store";

export const metadata = {
  title: "Order Tracking",
  description: "Live DUPZ RESTAURANT order progress, details, and receipt.",
};

export default async function TrackingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getStore().orders.find((item) => item.id === id) ?? createPlaceholderOrder(id);

  return <OrderTrackingClient initialOrder={order} />;
}
