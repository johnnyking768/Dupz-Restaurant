import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "copper" | "gold" | "sage" | "dark" | "neutral";

const variants: Record<BadgeVariant, string> = {
  copper: "border-copper/20 bg-copper/10 text-copper",
  gold: "border-gold/35 bg-gold/15 text-copper",
  sage: "border-sage/25 bg-sage/10 text-sage",
  dark: "border-charcoal/10 bg-charcoal/8 text-charcoal",
  neutral: "border-border bg-paper-2 text-muted",
};

export function Badge({
  children,
  className,
  variant = "copper",
}: {
  children: ReactNode;
  className?: string;
  variant?: BadgeVariant;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-black uppercase",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
