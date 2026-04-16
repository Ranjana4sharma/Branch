"use client";

import Link from "next/link";
import { memo } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const pillLink =
  "rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-violet-400/35 hover:text-violet-700 hover:shadow-md dark:text-slate-300 dark:hover:border-violet-400/25 dark:hover:text-violet-200";

export const DashboardHeader = memo(function DashboardHeader({ title }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--background)]/85 px-4 py-4 backdrop-blur-md md:px-8 md:py-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 md:text-2xl dark:text-white">
            {title}
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Pick a section from the sidebar — everything updates here.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link prefetch href="/news" className={`hidden ${pillLink} sm:inline-flex`}>
            News
          </Link>
          <Link prefetch href="/gallery" className={`hidden ${pillLink} sm:inline-flex`}>
            Gallery
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
});
