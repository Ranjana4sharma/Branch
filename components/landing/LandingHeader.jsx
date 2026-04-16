"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Button } from "@/components/ui/Button";

const navItem =
  "hidden text-sm font-semibold text-slate-600 transition-colors hover:text-violet-600 dark:text-slate-300 dark:hover:text-violet-300 sm:inline";

export function LandingHeader() {
  return (
    <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-4 py-6 md:px-8 md:py-8">
      <Link href="/" prefetch className="group font-display text-xl font-bold md:text-2xl">
        <span className="text-gradient">Branch</span>{" "}
        <span className="text-slate-900 transition group-hover:text-violet-700 dark:text-white dark:group-hover:text-violet-200">
          LMS
        </span>
      </Link>
      <nav className="flex items-center gap-2 sm:gap-3">
        <Link prefetch href="/news" className={navItem}>
          News
        </Link>
        <Link prefetch href="/gallery" className={navItem}>
          Gallery
        </Link>
        <Link prefetch href="/verify" className={navItem}>
          Verify certificate
        </Link>
        <ThemeToggle />
        <Link href="/auth/login" prefetch>
          <Button variant="ghost" className="px-4 py-2.5 text-sm">
            Log in
          </Button>
        </Link>
        <Link href="/auth/register" prefetch>
          <Button className="px-3 py-2.5 text-sm shadow-violet-500/20 sm:px-4">
            Start free
          </Button>
        </Link>
      </nav>
    </header>
  );
}
