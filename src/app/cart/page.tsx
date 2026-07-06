"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { useApp } from "@/components/providers/app-provider";
import { money } from "@/lib/utils";

export default function CartPage() {
  const { cart, cartSubtotal, updateCartLine, removeFromCart } = useApp();
  const tax = cartSubtotal * 0.1;
  const total = cartSubtotal + tax;

  if (!cart.length) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center">
        <ShoppingBag className="mx-auto size-12 text-copper" />
        <h1 className="mt-5 font-serif text-4xl font-black">Your cart is waiting.</h1>
        <p className="mt-3 text-muted">Add a few dishes and come back for checkout.</p>
        <ButtonLink href="/menu" className="mt-6">
          Browse menu
        </ButtonLink>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <h1 className="font-serif text-5xl font-black">Cart</h1>
          <p className="mt-3 text-muted">Review quantities, edits, and custom kitchen notes.</p>
          <div className="mt-8 grid gap-4">
            {cart.map((line) => (
              <article key={line.id} className="grid gap-4 rounded-lg border border-border bg-paper p-4 shadow-sm sm:grid-cols-[140px_minmax(0,1fr)]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                  <Image src={line.image} alt={line.name} fill className="object-cover" sizes="140px" />
                </div>
                <div className="flex flex-col justify-between gap-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row">
                    <div>
                      <h2 className="font-serif text-2xl font-black">{line.name}</h2>
                      <p className="mt-1 text-sm text-muted">
                        {line.customizations.size} / {line.customizations.spiceLevel}
                        {line.customizations.extras.length ? ` / ${line.customizations.extras.join(", ")}` : ""}
                      </p>
                      {line.customizations.instructions && (
                        <p className="mt-2 rounded-md bg-cream px-3 py-2 text-sm text-muted">
                          {line.customizations.instructions}
                        </p>
                      )}
                    </div>
                    <div className="text-lg font-black text-copper">{money(line.price * line.quantity)}</div>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-md border border-border bg-cream">
                      <button className="grid size-10 place-items-center" onClick={() => updateCartLine(line.id, line.quantity - 1)} aria-label="Decrease quantity">
                        <Minus className="size-4" />
                      </button>
                      <span className="min-w-10 text-center font-black">{line.quantity}</span>
                      <button className="grid size-10 place-items-center" onClick={() => updateCartLine(line.id, line.quantity + 1)} aria-label="Increase quantity">
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <Button variant="ghost" onClick={() => removeFromCart(line.id)} icon={<Trash2 className="size-4" />}>
                      Remove
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="h-fit rounded-lg border border-border bg-paper p-6 shadow-sm lg:sticky lg:top-28">
          <h2 className="font-serif text-3xl font-black">Order summary</h2>
          <dl className="mt-6 grid gap-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-bold">{money(cartSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Estimated tax</dt>
              <dd className="font-bold">{money(tax)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-lg">
              <dt className="font-black">Total before tip</dt>
              <dd className="font-black text-copper">{money(total)}</dd>
            </div>
          </dl>
          <ButtonLink href="/checkout" className="mt-6 w-full">
            Checkout
          </ButtonLink>
          <Link href="/menu" className="mt-4 block text-center text-sm font-bold text-copper">
            Add more dishes
          </Link>
        </aside>
      </div>
    </section>
  );
}
