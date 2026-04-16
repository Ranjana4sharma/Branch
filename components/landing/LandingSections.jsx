"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { landingFeatures, landingTestimonials } from "@/components/landing/landingCopy";

const ease = [0.22, 1, 0.36, 1];

const tracks = ["Data fundamentals", "Design systems", "Leadership sprint"];

const trackCardCopy =
  "Curated modules, mentor notes, downloadable decks.";

export const LandingSections = memo(function LandingSections() {
  return (
    <>
      <section className="py-20">
        <h2 className="font-display text-center text-3xl font-bold tracking-tight md:text-4xl">
          Why institutes switch
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600 dark:text-slate-400">
          Clear roles, faster ops, and a UI that feels expensive — without the
          enterprise bloat.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {landingFeatures.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.42, delay: i * 0.07, ease }}
            >
              <GlassCard className="h-full transition duration-300 hover:-translate-y-1.5 hover:shadow-glass-lg">
                <div className="text-3xl">{f.icon}</div>
                <h3 className="font-display mt-4 text-lg font-semibold">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {f.body}
                </p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-20">
        <h2 className="font-display text-center text-3xl font-bold tracking-tight md:text-4xl">
          Featured learning tracks
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600 dark:text-slate-300">
          Branches publish courses with subjects, HD video, PDFs, and proctored
          exams—students unlock with a single Razorpay checkout.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {tracks.map((c, i) => (
            <motion.div
              key={c}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06, ease }}
            >
              <GlassCard className="group h-full">
                <div className="aspect-video rounded-2xl bg-gradient-to-br from-violet-500/35 via-fuchsia-500/25 to-rose-500/20 transition duration-500 group-hover:scale-[1.02] group-hover:shadow-lg" />
                <h3 className="font-display mt-4 text-lg font-semibold">
                  {c}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {trackCardCopy}
                </p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-16">
        <h2 className="font-display text-center text-3xl font-bold">
          Testimonials
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {landingTestimonials.map((t, i) => (
            <motion.div
              key={t.author}
              initial={{ opacity: 0, x: i === 0 ? -12 : 12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, ease }}
            >
              <GlassCard elevated>
                <p className="text-lg text-slate-700 dark:text-slate-200">
                  “{t.quote}”
                </p>
                <p className="mt-4 text-sm font-bold text-violet-600 dark:text-violet-300">
                  {t.author}
                </p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  );
});
