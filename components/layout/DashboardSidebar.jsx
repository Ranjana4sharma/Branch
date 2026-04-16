"use client";

import Link from "next/link";
import { memo } from "react";
import { DashboardNavItem } from "@/components/layout/DashboardNavItem";
import { Button } from "@/components/ui/Button";

export const DashboardSidebar = memo(function DashboardSidebar({
  nav,
  badge,
  userEmail,
  pathname,
  onLogout,
}) {
  return (
    <aside className="relative z-10 hidden h-screen w-[17rem] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)]/92 p-5 shadow-[4px_0_24px_rgba(12,18,34,0.04)] backdrop-blur-md md:flex dark:shadow-[4px_0_32px_rgba(0,0,0,0.25)]">
      <Link
        href="/"
        prefetch
        className="group font-display text-lg font-bold tracking-tight transition duration-200 hover:opacity-90"
      >
        <span className="text-gradient">Branch</span>
        <span className="text-slate-800 transition group-hover:text-violet-700 dark:text-slate-100 dark:group-hover:text-violet-200">
          {" "}
          LMS
        </span>
      </Link>
      {badge && (
        <p className="mt-3 inline-flex w-fit rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-700 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-200">
          {badge}
        </p>
      )}
      <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto pr-1">
        {nav.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <DashboardNavItem
              key={item.href}
              href={item.href}
              label={item.label}
              active={active}
            />
          );
        })}
      </nav>
      <div className="mt-auto space-y-3 border-t border-[var(--border)] pt-5">
        <p
          className="truncate text-xs font-medium text-slate-500 dark:text-slate-400"
          title={userEmail || undefined}
        >
          {userEmail}
        </p>
        <Button
          variant="ghost"
          className="w-full justify-center rounded-xl font-semibold"
          type="button"
          onClick={onLogout}
        >
          Log out
        </Button>
      </div>
    </aside>
  );
});
