import { nowIso, uid } from "@/lib/utils";

export type NewsletterSubscription = {
  id: string;
  email: string;
  source: string;
  createdAt: string;
  updatedAt: string;
};

const newsletterStore = globalThis as typeof globalThis & {
  dupzNewsletterSubscriptions?: NewsletterSubscription[];
};

export function getNewsletterSubscriptions() {
  if (!newsletterStore.dupzNewsletterSubscriptions) {
    newsletterStore.dupzNewsletterSubscriptions = [];
  }

  return newsletterStore.dupzNewsletterSubscriptions;
}

export function subscribeNewsletter(input: { email: string; source?: string }) {
  const subscriptions = getNewsletterSubscriptions();
  const email = input.email.trim().toLowerCase();
  const existing = subscriptions.find((subscription) => subscription.email === email);

  if (existing) {
    existing.source = input.source ?? existing.source;
    existing.updatedAt = nowIso();
    return { subscription: existing, created: false };
  }

  const subscription: NewsletterSubscription = {
    id: uid("news").toLowerCase(),
    email,
    source: input.source ?? "website",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  subscriptions.unshift(subscription);
  return { subscription, created: true };
}
