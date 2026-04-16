"use client";

import { useTheme } from "@/components/providers/ThemeProvider";

function SunIcon({ className }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon({ className }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export function ThemeToggle({ className = "" }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      className={`relative inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-violet-600 shadow-sm transition-all duration-200 ease-out hover:scale-105 hover:border-[color-mix(in_srgb,var(--accent)_25%,var(--border))] hover:shadow-md hover:shadow-violet-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] dark:text-violet-300 ${className}`}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
    >
      <span className="transition-transform duration-200 ease-out">
        {dark ? (
          <SunIcon className="text-amber-300" />
        ) : (
          <MoonIcon className="text-violet-600" />
        )}
      </span>
    </button>
  );
}
