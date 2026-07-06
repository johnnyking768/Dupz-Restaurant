import Image from "next/image";
import { Award, ChefHat, Flame, HeartHandshake } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const chefs = [
  {
    name: "Dara Dupz",
    role: "Founder and culinary director",
    image: "https://images.unsplash.com/photo-1566554273541-37a9ca77b91f?auto=format&fit=crop&w=900&q=82",
  },
  {
    name: "Mateo Alvarez",
    role: "Executive chef",
    image: "https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=900&q=82",
  },
  {
    name: "Nia Roberts",
    role: "Hospitality lead",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=82",
  },
];

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <Badge>Our story</Badge>
          <h1 className="mt-4 font-serif text-5xl font-black">A high-touch restaurant built for modern diners.</h1>
          <p className="mt-5 text-lg leading-8 text-muted">
            DUPZ RESTAURANT blends West African warmth, city dining polish, and delivery-first
            operations. Every digital touchpoint is designed to feel like hospitality, not a
            transaction.
          </p>
        </div>
        <div className="relative aspect-[5/4] overflow-hidden rounded-lg">
          <Image
            src="https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1400&q=82"
            alt="Guests dining inside a warm restaurant"
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
      </div>

      <div className="mt-16 grid gap-4 md:grid-cols-4">
        {[
          ["Live kitchen", "Real-time tickets and order status.", ChefHat],
          ["Fire cooking", "Char, smoke, spice, and comfort.", Flame],
          ["Guest care", "Saved preferences and live chat.", HeartHandshake],
          ["Owner ready", "Metrics, staff, coupons, and settings.", Award],
        ].map(([title, body, Icon]) => (
          <div key={title as string} className="rounded-lg border border-border bg-paper p-5">
            <Icon className="size-8 text-copper" />
            <h2 className="mt-4 font-serif text-xl font-black">{title as string}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{body as string}</p>
          </div>
        ))}
      </div>

      <div className="mt-16">
        <Badge>Team</Badge>
        <h2 className="mt-4 font-serif text-4xl font-black">Chef bios</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {chefs.map((chef) => (
            <article key={chef.name} className="overflow-hidden rounded-lg border border-border bg-paper">
              <div className="relative aspect-[4/3]">
                <Image src={chef.image} alt={chef.name} fill className="object-cover" sizes="33vw" />
              </div>
              <div className="p-5">
                <h3 className="font-serif text-2xl font-black">{chef.name}</h3>
                <p className="mt-1 text-sm font-bold text-copper">{chef.role}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
