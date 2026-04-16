"use client";

import Link from "next/link";
import { memo } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";

const ease = [0.22, 1, 0.36, 1];

export const LandingHero = memo(function LandingHero() {
  return (
    <section className="grid gap-14 py-10 lg:grid-cols-2 lg:items-center lg:py-20">
      <motion.div
        className="space-y-8"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
      >
        <p className="inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-violet-700 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-200">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-fuchsia-500" />
          Live · secure · role-based
        </p>
        <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 md:text-5xl lg:text-6xl dark:text-white">
          The premium LMS stack for{" "}
          <span className="text-gradient">serious institutes</span>
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          Next.js, MongoDB, JWT auth, Razorpay unlocks — three dashboards, one
          fast, glassy experience students and staff actually enjoy using.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/auth/register" prefetch>
            <Button className="px-8 py-3.5 text-base shadow-lg shadow-violet-500/25">
              Create account
            </Button>
          </Link>
          <Link href="/dashboard" prefetch>
            <Button variant="ghost" className="px-8 py-3.5 text-base">
              Go to dashboard
            </Button>
          </Link>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          {["Dark / light", "Role-based UI", "CDN-ready media"].map((t) => (
            <span
              key={t}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm backdrop-blur-sm dark:text-slate-300"
            >
              {t}
            </span>
          ))}
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.52, delay: 0.1, ease }}
      >
        <GlassCard
          elevated
          className="relative overflow-hidden transition-shadow duration-500 hover:shadow-glass-lg"
        >
          <div
            className="absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-90"
            style={{
              background:
                "radial-gradient(ellipse 70% 70% at 40% 40%, rgba(139, 92, 246, 0.28), rgba(217, 70, 239, 0.12) 55%, transparent 72%)",
            }}
          />
          <div
            className="absolute -bottom-10 left-8 h-36 w-36 rounded-full opacity-90"
            style={{
              background:
                "radial-gradient(ellipse 70% 70% at 50% 50%, rgba(6, 182, 212, 0.12), rgba(217, 70, 239, 0.1) 50%, transparent 72%)",
            }}
          />
          <p className="relative text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-300">
            Product snapshot
          </p>
          <h3 className="relative mt-3 font-display text-2xl font-bold tracking-tight">
            Revenue-ready dashboards
          </h3>
          <ul className="relative mt-6 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <li className="flex gap-2">
              <span className="text-violet-500">✓</span>
              Student timeline with locked / unlocked courses
            </li>
            <li className="flex gap-2">
              <span className="text-fuchsia-500">✓</span>
              Branch console for assets & academics
            </li>
            <li className="flex gap-2">
              <span className="text-rose-500">✓</span>
              Admin analytics with payment intelligence
            </li>
          </ul>
          <div className="relative mt-10 grid grid-cols-3 gap-3">
            {["Learn", "Teach", "Scale"].map((t) => (
              <div
                key={t}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] py-3 text-center text-xs font-bold transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:shadow-md"
              >
                {t}
              </div>
            ))}
          </div>
        </GlassCard>
      </motion.div>
    </section>
  );
});
