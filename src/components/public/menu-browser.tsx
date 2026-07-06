"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Filter, Minus, Plus, Search, ShoppingCart, SlidersHorizontal, Star, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { useApp } from "@/components/providers/app-provider";
import { categories, menuItems } from "@/lib/data";
import type { MenuItem } from "@/lib/types";
import { money } from "@/lib/utils";

const dietaryTags = ["vegetarian", "vegan", "gluten-free", "spicy", "popular", "new"];

export function MenuBrowser() {
  const searchParams = useSearchParams();
  const initialDish = searchParams.get("dish");
  const initialItem = menuItems.find((item) => item.slug === initialDish) ?? null;
  const { addToCart } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [tag, setTag] = useState("All");
  const [sort, setSort] = useState("popular");
  const [maxPrice, setMaxPrice] = useState(40000);
  const [selected, setSelected] = useState<MenuItem | null>(initialItem);
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState("Regular");
  const [spiceLevel, setSpiceLevel] = useState("Chef's balance");
  const [extras, setExtras] = useState<string[]>([]);
  const [instructions, setInstructions] = useState("");
  const [notice, setNotice] = useState("");

  const hasActiveFilters =
    query.trim() !== "" || category !== "All" || tag !== "All" || sort !== "popular" || maxPrice !== 40000;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuItems
      .filter((item) => {
        const matchesQuery =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.ingredients.some((ingredient) => ingredient.toLowerCase().includes(q));
        const matchesCategory = category === "All" || item.category === category;
        const matchesTag =
          tag === "All" ||
          item.dietary.includes(tag) ||
          (tag === "popular" && item.popular) ||
          (tag === "new" && item.new);
        return matchesQuery && matchesCategory && matchesTag && item.price <= maxPrice;
      })
      .sort((a, b) => {
        if (sort === "price-low") return a.price - b.price;
        if (sort === "price-high") return b.price - a.price;
        if (sort === "rating") return b.rating - a.rating;
        if (sort === "new") return Number(Boolean(b.new)) - Number(Boolean(a.new));
        return Number(Boolean(b.popular)) - Number(Boolean(a.popular)) || b.reviews - a.reviews;
      });
  }, [category, maxPrice, query, sort, tag]);

  const relatedItems = useMemo(() => {
    if (!selected) return [];
    return menuItems
      .filter((item) => item.id !== selected.id && item.category === selected.category)
      .slice(0, 3);
  }, [selected]);

  function resetFilters() {
    setQuery("");
    setCategory("All");
    setTag("All");
    setSort("popular");
    setMaxPrice(40000);
  }

  function openItem(item: MenuItem) {
    setSelected(item);
    setQuantity(1);
    setSize("Regular");
    setSpiceLevel("Chef's balance");
    setExtras([]);
    setInstructions("");
  }

  function toggleExtra(extra: string) {
    setExtras((current) =>
      current.includes(extra) ? current.filter((item) => item !== extra) : [...current, extra],
    );
  }

  function addSelectedToCart() {
    if (!selected) return;
    addToCart(selected, { size, spiceLevel, extras, instructions }, quantity);
    setNotice(`${quantity} x ${selected.name} added to cart`);
    window.setTimeout(() => setNotice(""), 2600);
    setSelected(null);
    setQuantity(1);
    setExtras([]);
    setInstructions("");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="h-fit rounded-lg border border-border bg-paper p-5 shadow-sm lg:sticky lg:top-28">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-5 text-copper" />
            <h2 className="font-serif text-2xl font-black">Filters</h2>
          </div>
          <div className="mt-5 grid gap-4">
            <div>
              <Label htmlFor="search">Search</Label>
              <div className="relative mt-2">
                <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted" />
                <Input id="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Dish or ingredient" className="pl-9" />
              </div>
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Select id="category" value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2">
                <option>All</option>
                {categories.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="tag">Dietary tag</Label>
              <Select id="tag" value={tag} onChange={(event) => setTag(event.target.value)} className="mt-2">
                <option>All</option>
                {dietaryTags.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="sort">Sort</Label>
              <Select id="sort" value={sort} onChange={(event) => setSort(event.target.value)} className="mt-2">
                <option value="popular">Popular</option>
                <option value="rating">Rating</option>
                <option value="new">New</option>
                <option value="price-low">Price low to high</option>
                <option value="price-high">Price high to low</option>
              </Select>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="max-price">Max price</Label>
                <span className="text-sm font-black text-copper">{money(maxPrice)}</span>
              </div>
              <input
                id="max-price"
                type="range"
                min="6000"
                max="40000"
                step="1000"
                value={maxPrice}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                className="mt-3 w-full accent-copper"
              />
            </div>
            {hasActiveFilters && (
              <Button type="button" variant="secondary" onClick={resetFilters}>
                Clear filters
              </Button>
            )}
          </div>
        </aside>

        <section>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Badge>Full menu</Badge>
              <h1 className="mt-4 font-serif text-4xl font-black sm:text-5xl">
                Searchable chef menu
              </h1>
              <p className="mt-3 text-muted">
                {filtered.length} dishes match your filters. Every item supports quantity,
                customization, and cart checkout.
              </p>
            </div>
            {notice && (
              <div className="flex flex-wrap items-center gap-3 rounded-md bg-success px-4 py-3 text-sm font-bold text-white">
                <span>{notice}</span>
                <Link href="/cart" className="inline-flex items-center gap-1 underline decoration-white/50 underline-offset-4">
                  <ShoppingCart className="size-4" />
                  View cart
                </Link>
              </div>
            )}
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-lg border border-border bg-paper shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                <button className="relative block aspect-[4/3] w-full overflow-hidden text-left" onClick={() => openItem(item)}>
                  <Image src={item.image} alt={item.name} fill className="object-cover transition duration-500 hover:scale-105" sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                    {item.popular && <Badge className="bg-charcoal/80 text-cream">Popular</Badge>}
                    {item.new && <Badge className="bg-sage text-white">New</Badge>}
                  </div>
                </button>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-serif text-2xl font-black">{item.name}</h2>
                    <span className="font-black text-copper">{money(item.price)}</span>
                  </div>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-muted">{item.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.dietary.slice(0, 3).map((name) => (
                      <span key={name} className="rounded-full bg-charcoal/6 px-2.5 py-1 text-xs font-bold text-muted">
                        {name}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1 text-sm font-bold">
                      <Star className="size-4 fill-gold text-gold" />
                      {item.rating} ({item.reviews})
                    </span>
                    <Button onClick={() => openItem(item)} className="px-3" icon={<Plus className="size-4" />}>
                      Add
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="mt-8 rounded-lg border border-border bg-paper p-10 text-center">
              <Filter className="mx-auto size-10 text-copper" />
              <h2 className="mt-4 font-serif text-2xl font-black">No dishes found</h2>
              <p className="mt-2 text-muted">Adjust your search, tag, category, or price range.</p>
              <Button type="button" variant="secondary" onClick={resetFilters} className="mt-5">
                Reset menu
              </Button>
            </div>
          )}
        </section>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-charcoal/70 p-4 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <section
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-paper shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="item-detail-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="grid md:grid-cols-[0.95fr_1.05fr]">
              <div className="relative min-h-72">
                <Image src={selected.image} alt={selected.name} fill className="object-cover" sizes="(min-width: 768px) 45vw, 100vw" />
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Badge>{selected.category}</Badge>
                    <h2 id="item-detail-title" className="mt-3 font-serif text-3xl font-black">{selected.name}</h2>
                  </div>
                  <button type="button" className="grid size-10 place-items-center rounded-md bg-charcoal/5" onClick={() => setSelected(null)} aria-label="Close item details">
                    <X className="size-5" />
                  </button>
                </div>
                <p className="mt-4 leading-7 text-muted">{selected.longDescription}</p>
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-md bg-cream p-3">
                    <p className="text-xs font-bold uppercase text-muted">Calories</p>
                    <p className="font-black">{selected.calories}</p>
                  </div>
                  <div className="rounded-md bg-cream p-3">
                    <p className="text-xs font-bold uppercase text-muted">Prep</p>
                    <p className="font-black">{selected.prepMinutes}m</p>
                  </div>
                  <div className="rounded-md bg-cream p-3">
                    <p className="text-xs font-bold uppercase text-muted">Rating</p>
                    <p className="font-black">{selected.rating}</p>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 rounded-md bg-cream p-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-muted">Ingredients</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selected.ingredients.map((ingredient) => (
                        <span key={ingredient} className="rounded-full bg-paper px-2.5 py-1 text-xs font-bold text-muted">
                          {ingredient}
                        </span>
                      ))}
                    </div>
                  </div>
                  {selected.dietary.length > 0 && (
                    <div>
                      <p className="text-xs font-bold uppercase text-muted">Dietary notes</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selected.dietary.map((name) => (
                          <span key={name} className="rounded-full bg-charcoal/6 px-2.5 py-1 text-xs font-bold text-muted">
                            {name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 grid gap-4">
                  <div>
                    <Label htmlFor="size">Size</Label>
                    <Select id="size" className="mt-2" value={size} onChange={(event) => setSize(event.target.value)}>
                      <option>Regular</option>
                      <option>Large +₦4,000</option>
                      <option>Tasting portion</option>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="spice">Spice level</Label>
                    <Select id="spice" className="mt-2" value={spiceLevel} onChange={(event) => setSpiceLevel(event.target.value)}>
                      <option>{"Chef's balance"}</option>
                      <option>Mild</option>
                      <option>Medium</option>
                      <option>Hot</option>
                    </Select>
                  </div>
                  <div>
                    <Label>Extras</Label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {["Extra sauce", "Add avocado", "Smoked cheddar", "Extra greens"].map((extra) => (
                        <button
                          key={extra}
                          type="button"
                          onClick={() => toggleExtra(extra)}
                          className={`rounded-full border px-3 py-2 text-sm font-bold transition ${
                            extras.includes(extra)
                              ? "border-copper bg-copper text-white"
                              : "border-border bg-cream text-muted"
                          }`}
                        >
                          {extra}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="instructions">Special instructions</Label>
                    <Textarea id="instructions" className="mt-2" value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Allergies, packaging, sauce on side..." />
                  </div>
                  {relatedItems.length > 0 && (
                    <div>
                      <Label>Similar picks</Label>
                      <div className="mt-2 grid gap-2 sm:grid-cols-3">
                        {relatedItems.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => openItem(item)}
                            className="rounded-md border border-border bg-cream p-3 text-left text-sm transition hover:border-copper"
                          >
                            <span className="block font-black">{item.name}</span>
                            <span className="mt-1 block text-xs font-bold text-copper">{money(item.price)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="inline-flex w-fit items-center rounded-md border border-border">
                      <button type="button" className="grid size-11 place-items-center" onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity">
                        <Minus className="size-4" />
                      </button>
                      <span className="min-w-10 text-center font-black">{quantity}</span>
                      <button type="button" className="grid size-11 place-items-center" onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity">
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <Button onClick={addSelectedToCart} className="min-w-56" icon={<Plus className="size-4" />}>
                      Add {money(selected.price * quantity)}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
