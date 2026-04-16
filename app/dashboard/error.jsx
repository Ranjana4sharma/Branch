"use client";

import { useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

export default function DashboardError({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[40vh] items-center justify-center p-6">
      <GlassCard elevated className="max-w-md text-center">
        <h2 className="font-display text-lg font-semibold">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          This section hit an error. You can retry or go back.
        </p>
        <Button type="button" className="mt-6" onClick={() => reset()}>
          Try again
        </Button>
      </GlassCard>
    </div>
  );
}
