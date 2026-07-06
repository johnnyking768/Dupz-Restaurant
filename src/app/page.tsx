import Image from "next/image";
import { ArrowRight, CalendarDays, ChefHat, Clock, MapPin, PackageCheck, Search, Star, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { NewsletterForm } from "@/components/public/newsletter-form";
import { menuItems, reviews, settings } from "@/lib/data";
import { money } from "@/lib/utils";

const featured = menuItems.filter((item) => item.featured || item.popular).slice(0, 6);
const gallery = [
  "photo-1504674900247-0877df9cc836",
  "photo-1543353071-873f17a7a088",
  "photo-1555939594-58d7cb561ad1",
  "photo-1559847844-5315695dadae",
  "photo-1546833999-b9f581a1996d",
  "photo-1513558161293-cdaf765ed2fd",
];

export default function Home() {
  return (
    <>
      <section className="relative min-h-[calc(100vh-5rem)] overflow-hidden bg-charcoal text-cream">
        <Image
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1800&q=85"
          alt="A premium restaurant table filled with plated dishes"
          fill
          priority
          className="object-cover opacity-58"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/72 to-charcoal/20" />
        <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-7xl flex-col justify-center px-4 pb-20 pt-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Badge className="border-gold/40 bg-gold/15 text-gold">Open today until 10 PM</Badge>
            <h1 className="mt-6 font-serif text-5xl font-black leading-[1.05] text-white sm:text-7xl">
              DUPZ RESTAURANT
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-cream/82 sm:text-xl">
              Chef-led comfort, polished delivery, effortless table booking, and live order tracking
              from one premium restaurant platform.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/menu" icon={<PackageCheck className="size-4" />} className="min-h-12">
                Order Now
              </ButtonLink>
              <ButtonLink href="/reservations" variant="secondary" icon={<CalendarDays className="size-4" />} className="min-h-12 border-white/20 bg-white/10 text-white hover:bg-white/15">
                Book a Table
              </ButtonLink>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-cream to-transparent p-4">
          <div className="mx-auto grid max-w-7xl gap-3 rounded-lg border border-white/30 bg-paper/92 p-3 text-charcoal shadow-xl backdrop-blur md:grid-cols-3">
            {[
              ["Avg delivery", "28 min", Truck],
              ["Reservations", "Live availability", CalendarDays],
              ["Guest rating", "4.9/5", Star],
            ].map(([label, value, Icon]) => (
              <div key={label as string} className="flex items-center gap-3 rounded-md bg-cream p-3">
                <Icon className="size-5 text-copper" />
                <div>
                  <p className="text-xs font-bold uppercase text-muted">{label as string}</p>
                  <p className="font-black">{value as string}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grain px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Badge>Popular now</Badge>
              <h2 className="mt-4 font-serif text-4xl font-black">Signature dishes</h2>
            </div>
            <ButtonLink href="/menu" variant="secondary" icon={<ArrowRight className="size-4" />}>
              Full Menu
            </ButtonLink>
          </div>
          <div className="-mx-4 mt-8 flex snap-x gap-5 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
            {featured.map((item) => (
              <article key={item.id} className="min-w-[82vw] snap-start overflow-hidden rounded-lg border border-border bg-paper shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:min-w-[360px] lg:min-w-[380px]">
                <div className="relative aspect-[4/3]">
                  <Image src={item.image} alt={item.name} fill className="object-cover" sizes="(min-width: 1024px) 33vw, 100vw" />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-serif text-2xl font-black">{item.name}</h3>
                    <span className="font-black text-copper">{money(item.price)}</span>
                  </div>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-muted">{item.description}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="flex items-center gap-1 text-sm font-bold">
                      <Star className="size-4 fill-gold text-gold" />
                      {item.rating} ({item.reviews})
                    </span>
                    <ButtonLink href={`/menu?dish=${item.slug}`} variant="ghost" className="px-3">
                      Customize
                    </ButtonLink>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <Badge>Order flow</Badge>
            <h2 className="mt-4 font-serif text-4xl font-black">Order, track, enjoy.</h2>
            <p className="mt-4 text-muted">
              Every diner gets a premium public experience; staff get live dashboards that keep the
              kitchen, floor, and delivery team aligned.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Browse", "Search by dish, ingredient, dietary tag, or popularity.", Search],
              ["Track", "Follow every status change from placement to completion.", Clock],
              ["Enjoy", "Pickup, dine-in, or delivery with a saved receipt.", ChefHat],
            ].map(([title, body, Icon]) => (
              <div key={title as string} className="rounded-lg border border-border bg-cream p-5">
                <Icon className="size-8 text-copper" />
                <h3 className="mt-4 font-serif text-xl font-black">{title as string}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{body as string}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-charcoal px-4 py-20 text-cream sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
          <div>
            <Badge className="border-gold/40 bg-gold/15 text-gold">Special offer</Badge>
            <h2 className="mt-4 font-serif text-4xl font-black text-white">Use DUPZ10 for 10% off.</h2>
            <p className="mt-4 max-w-2xl text-cream/70">
              Valid on orders over ₦35,000. The coupon engine tracks usage, expiry, minimum order value,
              and revenue impact in the admin dashboard.
            </p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/8 p-6">
            <p className="text-sm font-bold uppercase text-gold">Tonight&apos;s table forecast</p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              {["6 PM", "7 PM", "8 PM"].map((time, index) => (
                <div key={time} className="rounded-md bg-white/10 p-4">
                  <p className="font-black">{time}</p>
                  <p className="mt-1 text-sm text-cream/65">{[6, 3, 8][index]} tables</p>
                </div>
              ))}
            </div>
            <ButtonLink href="/reservations" className="mt-5 w-full">
              Reserve tonight
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 lg:grid-cols-3">
            {reviews.map((review) => (
              <article key={review.id} className="rounded-lg border border-border bg-paper p-6">
                <div className="flex gap-1 text-gold">
                  {Array.from({ length: review.rating }).map((_, index) => (
                    <Star key={index} className="size-4 fill-gold" />
                  ))}
                </div>
                <h3 className="mt-4 font-serif text-2xl font-black">{review.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{review.body}</p>
                <p className="mt-4 text-sm font-black">{review.customerName}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-sage px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <Badge className="border-white/25 bg-white/15 text-white">Newsletter</Badge>
            <h2 className="mt-4 font-serif text-4xl font-black">Reserve the first taste.</h2>
            <p className="mt-4 max-w-xl text-white/78">
              Seasonal menus, chef counter nights, and private dining holds land here before they
              hit the public calendar.
            </p>
          </div>
          <NewsletterForm dark source="home" />
        </div>
      </section>

      <section className="bg-paper px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Badge>Gallery</Badge>
              <h2 className="mt-4 font-serif text-4xl font-black">A dining room that photographs itself.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted">
              Real image-led pages help this feel demo-ready for a restaurant owner from the first
              load.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
            {gallery.map((id, index) => (
              <div key={id} className="relative aspect-square overflow-hidden rounded-lg">
                <Image
                  src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=82`}
                  alt={`DUPZ restaurant gallery ${index + 1}`}
                  fill
                  className="object-cover transition duration-500 hover:scale-105"
                  sizes="(min-width: 768px) 33vw, 50vw"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Badge>Find us</Badge>
            <h2 className="mt-4 font-serif text-4xl font-black">Dinner in the city, delivery at home.</h2>
            <p className="mt-4 flex gap-2 text-muted">
              <MapPin className="mt-1 size-4 text-copper" />
              {settings.address}
            </p>
          </div>
          <iframe
            src={settings.mapEmbed}
            className="h-80 w-full rounded-lg border border-border"
            loading="lazy"
            title="DUPZ RESTAURANT map"
          />
        </div>
      </section>
    </>
  );
}
