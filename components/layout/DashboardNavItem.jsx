"use client";

import Link from "next/link";
import { memo } from "react";

export const DashboardNavItem = memo(function DashboardNavItem({
  href,
  label,
  active,
}) {
  return (
    <Link
      prefetch
      href={href}
      className={`relative block rounded-xl py-2.5 pl-4 pr-3 text-sm font-semibold tracking-tight transition-all duration-200 ease-out ${
        active
          ? "border-l-[3px] border-violet-500 bg-gradient-to-r from-violet-500/12 to-fuchsia-500/5 text-violet-900 shadow-sm dark:border-violet-400 dark:from-violet-500/18 dark:to-fuchsia-500/8 dark:text-violet-50"
          : "border-l-[3px] border-transparent text-slate-600 hover:translate-x-0.5 hover:border-slate-200 hover:bg-[var(--surface-elevated)] dark:text-slate-300 dark:hover:border-slate-600/80"
      }`}
    >
      {label}
    </Link>
  );
});
