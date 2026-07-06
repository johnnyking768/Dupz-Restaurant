import { roleHome } from "@/lib/auth/roles";
import type { Role } from "@/lib/types";

export function safeRelativePath(value: string | null | undefined, fallback = "/") {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export function getAppUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function authCallbackUrl(nextPath: string) {
  const url = new URL("/auth/callback", getAppUrl());
  url.searchParams.set("next", safeRelativePath(nextPath));
  return url.toString();
}

export function roleRedirect(role: Role, requestedNext?: string | null) {
  const next = safeRelativePath(requestedNext, "");
  return next || roleHome(role);
}
