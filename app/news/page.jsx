"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function NewsPage() {
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    fetch("/api/notice")
      .then((r) => r.json())
      .then((d) => setNotices(d.notices || []))
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:px-8 md:py-14">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          prefetch
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-bold text-violet-600 shadow-sm transition hover:border-violet-400/35 dark:text-violet-300"
        >
          ← Home
        </Link>
        <ThemeToggle />
      </div>
      <h1 className="font-display text-4xl font-bold tracking-tight">News & notices</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        Campus-wide and branch updates.
      </p>
      <div className="mt-8 space-y-4">
        {notices.length === 0 && (
          <p className="text-sm text-slate-500">No notices yet.</p>
        )}
        {notices.map((n) => (
          <GlassCard key={n._id}>
            <p className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
              {new Date(n.createdAt).toLocaleDateString()}
            </p>
            <h2 className="font-display mt-2 text-xl font-semibold">{n.title}</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">
              {n.body}
            </p>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
