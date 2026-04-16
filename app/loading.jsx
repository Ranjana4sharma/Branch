import { Skeleton } from "@/components/ui/Skeleton";

/** Instant feedback while the home segment prepares (fonts + RSC payload). */
export default function HomeLoading() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden>
        <div className="absolute -left-[20%] top-0 h-[min(560px,70vw)] w-[min(560px,70vw)] rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute -right-[10%] top-[20%] h-[min(480px,60vw)] w-[min(480px,60vw)] rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>
      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-4 py-6 md:px-8 md:py-8">
        <Skeleton className="h-8 w-40 rounded-lg md:h-9 md:w-48" />
        <div className="flex items-center gap-2 sm:gap-3">
          <Skeleton className="hidden h-9 w-24 rounded-xl sm:block" />
          <Skeleton className="h-11 w-11 rounded-2xl" />
          <Skeleton className="h-9 w-20 rounded-2xl" />
          <Skeleton className="h-9 w-24 rounded-2xl" />
        </div>
      </header>
      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-28 md:px-8">
        <div className="grid gap-14 py-10 lg:grid-cols-2 lg:items-center lg:py-20">
          <div className="space-y-6">
            <Skeleton className="h-8 w-48 rounded-full" />
            <Skeleton className="h-12 w-full max-w-lg" />
            <Skeleton className="h-12 w-full max-w-md" />
            <Skeleton className="h-24 w-full max-w-xl" />
            <div className="flex flex-wrap gap-3">
              <Skeleton className="h-12 w-40 rounded-2xl" />
              <Skeleton className="h-12 w-44 rounded-2xl" />
            </div>
          </div>
          <Skeleton className="min-h-[320px] rounded-3xl lg:min-h-[380px]" />
        </div>
        <div className="py-10" aria-busy="true" aria-label="Loading page content">
          <Skeleton className="mx-auto mb-3 h-9 w-64 rounded-lg" />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-52 rounded-2xl" />
            ))}
          </div>
        </div>
      </main>
      <footer className="relative z-10 border-t border-[var(--border)] bg-[var(--surface)]/60 py-12">
        <Skeleton className="mx-auto h-4 w-72" />
      </footer>
    </div>
  );
}
