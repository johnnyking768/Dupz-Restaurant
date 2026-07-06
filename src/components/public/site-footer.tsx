import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, Phone, Twitter } from "lucide-react";
import { NewsletterForm } from "@/components/public/newsletter-form";
import { settings } from "@/lib/data";

export function SiteFooter() {
  return (
    <footer className="bg-charcoal text-cream">
      <div className="section-shell grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="font-serif text-3xl font-black">DUPZ RESTAURANT</div>
          <p className="mt-4 max-w-md text-sm leading-7 text-cream/70">
            Premium ordering, polished reservations, and live restaurant operations in one warm,
            high-touch platform.
          </p>
          <NewsletterForm compact dark source="footer" className="mt-6" />
        </div>

        <div>
          <h2 className="text-sm font-black uppercase text-gold">Visit</h2>
          <ul className="mt-4 grid gap-3 text-sm text-cream/70">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 size-4 text-copper" />
              {settings.address}
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 size-4 text-copper" />
              {settings.phone}
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 size-4 text-copper" />
              {settings.email}
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-black uppercase text-gold">Hours</h2>
          <ul className="mt-4 grid gap-2 text-sm text-cream/70">
            {Object.entries(settings.hours).slice(0, 5).map(([day, hours]) => (
              <li key={day} className="flex justify-between gap-4">
                <span>{day.slice(0, 3)}</span>
                <span>{hours}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-black uppercase text-gold">Explore</h2>
          <nav className="mt-4 grid gap-2 text-sm text-cream/70">
            {[
              ["/menu", "Order now"],
              ["/reservations", "Book a table"],
              ["/account", "Customer account"],
              ["/admin", "Admin dashboard"],
              ["/kitchen", "Kitchen display"],
              ["/faq", "FAQ"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="transition hover:text-gold">
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-5 flex gap-2">
            {[
              [Instagram, "Instagram"],
              [Facebook, "Facebook"],
              [Twitter, "Twitter"],
            ].map(([Icon, label]) => (
              <a
                key={label as string}
                href="https://example.com"
                className="grid size-10 place-items-center rounded-md border border-white/10 text-cream/70 transition hover:border-copper hover:text-gold"
                aria-label={`DUPZ RESTAURANT ${label as string}`}
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-cream/50">
        Copyright 2026 DUPZ RESTAURANT. Demo platform built for premium restaurant operations.
      </div>
    </footer>
  );
}
