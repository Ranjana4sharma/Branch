"use client";

import { useEffect } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

/**
 * Segment error UI for routes under `/` that throw (excluding nested routes with their own error.js).
 */
export default function RootRouteError({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center p-6">
      <GlassCard elevated className="max-w-md text-center">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          This page hit an error. You can retry or return home.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={() => reset()}>
            Try again
          </Button>
          <Link href="/">
            <Button variant="ghost" type="button">
              Home
            </Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
