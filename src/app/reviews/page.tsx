import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { reviews } from "@/lib/data";

export default function ReviewsPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Badge>Reviews</Badge>
      <h1 className="mt-4 font-serif text-5xl font-black">Guest stories</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {reviews.map((review) => (
          <article key={review.id} className="rounded-lg border border-border bg-paper p-6">
            <div className="flex gap-1 text-gold">
              {Array.from({ length: review.rating }).map((_, index) => (
                <Star key={index} className="size-4 fill-gold" />
              ))}
            </div>
            <h2 className="mt-4 font-serif text-2xl font-black">{review.title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted">{review.body}</p>
            {review.response && (
              <p className="mt-4 rounded-md bg-cream p-3 text-sm text-muted">
                <strong className="text-charcoal">DUPZ replied:</strong> {review.response}
              </p>
            )}
            <p className="mt-4 text-sm font-black">{review.customerName}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
