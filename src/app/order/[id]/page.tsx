import Link from "next/link";
import { CheckCircle2, ReceiptText, Timer } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { getStore } from "@/lib/server-store";
import { money } from "@/lib/utils";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getStore().orders.find((item) => item.id === id);

  if (!order) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center">
        <ReceiptText className="mx-auto size-12 text-copper" />
        <h1 className="mt-5 font-serif text-4xl font-black">Order not found</h1>
        <ButtonLink href="/menu" className="mt-6">
          Back to menu
        </ButtonLink>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-lg border border-border bg-paper p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto size-14 text-success" />
        <h1 className="mt-5 font-serif text-5xl font-black">Order confirmed</h1>
        <p className="mt-3 text-muted">
          {order.id} is {order.status.toLowerCase().replaceAll("_", " ")}. A confirmation email is
          queued for {order.customerEmail}.
        </p>
        <div className="mx-auto mt-6 grid max-w-lg gap-3 sm:grid-cols-3">
          <div className="rounded-md bg-cream p-4">
            <p className="text-xs font-bold uppercase text-muted">ETA</p>
            <p className="font-black">{order.etaMinutes} min</p>
          </div>
          <div className="rounded-md bg-cream p-4">
            <p className="text-xs font-bold uppercase text-muted">Type</p>
            <p className="font-black">{order.type.replace("_", " ")}</p>
          </div>
          <div className="rounded-md bg-cream p-4">
            <p className="text-xs font-bold uppercase text-muted">Total</p>
            <p className="font-black">{money(order.total)}</p>
          </div>
        </div>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href={`/track/${order.id}`} icon={<Timer className="size-4" />}>
            Track order
          </ButtonLink>
          <ButtonLink href="/account" variant="secondary">
            View account
          </ButtonLink>
        </div>
      </div>

      <div className="mt-8 rounded-lg border border-border bg-paper p-6">
        <h2 className="font-serif text-3xl font-black">Receipt</h2>
        <div className="mt-5 grid gap-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between gap-4 border-b border-border pb-3 text-sm">
              <span>
                {item.quantity} x {item.name}
              </span>
              <span className="font-bold">{money(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <Link href="/menu" className="mt-5 inline-block text-sm font-bold text-copper">
          Reorder favorites
        </Link>
      </div>
    </section>
  );
}
