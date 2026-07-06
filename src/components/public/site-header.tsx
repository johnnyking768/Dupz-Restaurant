"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/components/providers/app-provider";
import { roleHome } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

const links = [
  { href: "/menu", label: "Menu" },
  { href: "/reservations", label: "Reservations" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { cartCount, activeUser, setActiveUser } = useApp();
  const accountHref = activeUser ? roleHome(activeUser.role) : "/login";

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setActiveUser(null);
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-charcoal/94 text-cream shadow-lg shadow-charcoal/10 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="DUPZ RESTAURANT home">
          <span className="grid size-11 place-items-center rounded-md bg-copper font-serif text-xl font-black text-white shadow-sm shadow-copper/25">
            D
          </span>
          <span className="leading-none">
            <span className="block font-serif text-xl font-black">DUPZ</span>
            <span className="block text-[11px] font-bold uppercase text-gold">Restaurant</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-bold text-cream/78 transition hover:bg-white/10 hover:text-white",
                pathname === link.href && "bg-white/10 text-white shadow-inner shadow-white/5",
              )}
              aria-current={pathname === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/cart"
            className="relative grid size-11 place-items-center rounded-md border border-white/15 text-cream transition hover:border-copper hover:text-gold"
            aria-label="Cart"
            title="Cart"
          >
            <ShoppingBag className="size-5" />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-copper text-xs font-black text-white">
                {cartCount}
              </span>
            )}
          </Link>
          {activeUser ? (
            <>
              <Link
                href={accountHref}
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-white/15 px-3 text-sm font-bold text-cream transition hover:border-copper hover:text-gold"
              >
                <UserRound className="size-4" />
                {activeUser.name.split(" ")[0]}
              </Link>
              <Button variant="secondary" size="sm" className="min-h-11 border-white/15 bg-white/5 text-cream hover:bg-white/10" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-3 py-2 text-sm font-bold text-cream/80 transition hover:text-white">
                Login
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-11 items-center rounded-md bg-copper px-4 text-sm font-bold text-white transition hover:bg-copper-dark"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          className="grid size-11 place-items-center rounded-md border border-white/15 transition hover:bg-white/10 lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 px-4 py-4 lg:hidden">
          <nav className="mx-auto grid max-w-7xl gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-3 text-sm font-bold text-cream/85 hover:bg-white/10"
                aria-current={pathname === link.href ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                href="/cart"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-white/15 px-3 font-bold"
              >
                <ShoppingBag className="size-4" />
                Cart ({cartCount})
              </Link>
              <Link
                href={accountHref}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-copper px-3 font-bold text-white"
              >
                <UserRound className="size-4" />
                {activeUser ? "Dashboard" : "Login"}
              </Link>
            </div>
            {activeUser && (
              <Button
                variant="secondary"
                className="mt-2 w-full border-white/15 bg-white/5 text-cream hover:bg-white/10"
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
              >
                Logout
              </Button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
