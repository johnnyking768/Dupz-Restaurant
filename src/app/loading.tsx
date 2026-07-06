import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="section-shell py-12">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="mt-5 h-16 w-full max-w-xl" />
          <Skeleton className="mt-4 h-24 w-full max-w-2xl" />
          <div className="mt-8 flex gap-3">
            <Skeleton className="h-12 w-32" />
            <Skeleton className="h-12 w-36" />
          </div>
        </div>
        <Skeleton className="min-h-96 w-full" />
      </div>
    </main>
  );
}
