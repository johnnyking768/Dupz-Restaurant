import Image from "next/image";
import { Badge } from "@/components/ui/badge";

const photos = [
  ["photo-1504674900247-0877df9cc836", "Chef dishes on a dinner table"],
  ["photo-1543353071-873f17a7a088", "A premium spread of fresh plates"],
  ["photo-1555939594-58d7cb561ad1", "A sauced main course"],
  ["photo-1528605248644-14dd04022da1", "Guests dining in a restaurant"],
  ["photo-1559847844-5315695dadae", "Garlic prawns in a pan"],
  ["photo-1546833999-b9f581a1996d", "Grilled lamb dish"],
  ["photo-1513558161293-cdaf765ed2fd", "Craft drink with citrus"],
  ["photo-1488477181946-6428a0291777", "Dessert on a plate"],
  ["photo-1563805042-7684c019e1cb", "Fruit dessert"],
];

export default function GalleryPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Badge>Gallery</Badge>
      <h1 className="mt-4 font-serif text-5xl font-black">Food, room, energy.</h1>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
        {photos.map(([id, alt], index) => (
          <div
            key={id}
            className={`relative overflow-hidden rounded-lg ${index === 0 || index === 4 ? "aspect-[4/5] md:row-span-2" : "aspect-square"}`}
          >
            <Image
              src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=1100&q=82`}
              alt={alt}
              fill
              className="object-cover transition duration-500 hover:scale-105"
              sizes="(min-width: 768px) 33vw, 50vw"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
