"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { GlassCard } from "@/components/ui/GlassCard";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function GalleryPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch("/api/gallery")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .catch(() => {});
  }, []);

  return (
    <div className="relative mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-14">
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
      <h1 className="font-display text-4xl font-bold tracking-tight">Gallery</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Featured photos and videos from branches.
      </p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <GlassCard
            key={it._id}
            className="overflow-hidden p-0 transition-shadow duration-300 hover:shadow-glass"
          >
            <div className="relative aspect-video bg-slate-200 dark:bg-slate-800">
              {it.type === "video" ? (
                <video
                  src={it.url}
                  className="h-full w-full object-cover"
                  controls
                  preload="none"
                  playsInline
                />
              ) : (
                <Image
                  src={it.url}
                  alt={it.title || "Gallery"}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  unoptimized
                />
              )}
            </div>
            <div className="p-4">
              <p className="text-sm font-semibold">{it.title || "Untitled"}</p>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
