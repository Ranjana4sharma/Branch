import dynamic from "next/dynamic";
import { LandingShell } from "@/components/landing/LandingShell";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingHero } from "@/components/landing/LandingHero";
import { LandingSectionsSkeleton } from "@/components/landing/LandingSectionsSkeleton";

const LandingSections = dynamic(
  () =>
    import("@/components/landing/LandingSections").then((m) => ({
      default: m.LandingSections,
    })),
  { loading: () => <LandingSectionsSkeleton /> }
);

/**
 * Server Component: static shell + header/hero; below-fold sections load in a separate chunk.
 */
export function LandingPage() {
  return (
    <LandingShell>
      <LandingHeader />
      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-28 md:px-8">
        <LandingHero />
        <LandingSections />
      </main>
    </LandingShell>
  );
}
