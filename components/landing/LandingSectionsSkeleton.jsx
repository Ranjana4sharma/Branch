import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Placeholder grid matching below-the-fold landing sections layout (features + cards).
 * Rendered while the lazy `LandingSections` chunk loads.
 */
export function LandingSectionsSkeleton() {
  return (
    <div className="py-20" aria-busy="true" aria-label="Loading more content">
      <Skeleton className="mx-auto mb-3 h-9 w-64 rounded-lg" />
      <Skeleton className="mx-auto mb-12 h-4 w-full max-w-2xl" />
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
          >
            <Skeleton className="mb-4 h-10 w-10 rounded-xl" />
            <Skeleton className="mb-2 h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-5/6" />
          </div>
        ))}
      </div>
      <div className="py-12">
        <Skeleton className="mx-auto mb-3 h-9 w-72 rounded-lg" />
        <Skeleton className="mx-auto mb-12 h-4 w-full max-w-2xl" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
