import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type CardTone = "paper" | "cream" | "dark";

const tones: Record<CardTone, string> = {
  paper: "border-border bg-paper text-charcoal shadow-soft",
  cream: "border-border bg-cream text-charcoal shadow-sm",
  dark: "border-white/10 bg-charcoal text-cream shadow-strong",
};

export function Card({
  className,
  tone = "paper",
  ...props
}: HTMLAttributes<HTMLDivElement> & { tone?: CardTone }) {
  return (
    <div
      className={cn("rounded-md border", tones[tone], className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 pb-0", className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("font-serif text-2xl font-black", className)} {...props} />;
}

export function SectionHeader({
  eyebrow,
  title,
  children,
  action,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col justify-between gap-4 md:flex-row md:items-end", className)}>
      <div>
        {eyebrow}
        <h2 className="mt-4 font-serif text-4xl font-black leading-tight text-charcoal">{title}</h2>
        {children && <div className="mt-3 max-w-2xl text-muted">{children}</div>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Card className="p-10 text-center">
      {icon && <div className="mx-auto grid size-12 place-items-center rounded-md bg-copper/10 text-copper">{icon}</div>}
      <h2 className="mt-4 font-serif text-2xl font-black">{title}</h2>
      {children && <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </Card>
  );
}
