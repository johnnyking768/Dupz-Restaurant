import { Badge } from "@/components/ui/badge";

const faqs = [
  ["How do live order updates work?", "The diner, admin, and kitchen views share the same order API and subscribe to a server-sent event stream for fresh status data."],
  ["Can I reserve and later modify a table?", "Yes. Reservations are stored with table assignment, status, requests, and can be cancelled or updated from the customer dashboard."],
  ["Is Stripe required locally?", "No. Without Stripe keys, checkout falls back to a demo payment provider and creates a paid test order. Add Stripe keys for real test checkout sessions."],
  ["What roles are included?", "Customer, kitchen, staff/manager, and admin roles are protected and redirect to the right operational surface."],
  ["Can the restaurant edit menu items?", "Yes. Admins can add dishes, toggle availability, edit prices, and remove items from the management dashboard."],
];

export default function FAQPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <Badge>FAQ</Badge>
      <h1 className="mt-4 font-serif text-5xl font-black">Useful answers</h1>
      <div className="mt-8 grid gap-4">
        {faqs.map(([question, answer]) => (
          <details key={question} className="rounded-lg border border-border bg-paper p-5">
            <summary className="cursor-pointer font-serif text-xl font-black">{question}</summary>
            <p className="mt-3 text-sm leading-6 text-muted">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
