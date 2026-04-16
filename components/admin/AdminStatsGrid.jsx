"use client";

import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";

const statEase = [0.22, 1, 0.36, 1];

export const AdminStatsGrid = memo(function AdminStatsGrid({ data }) {
  const items = useMemo(
    () => [
      ["Revenue (₹)", data.revenue],
      ["Courses", data.courses],
      ["Students", data.students],
      ["Branches", data.branches],
    ],
    [data.branches, data.courses, data.revenue, data.students]
  );

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {items.map(([k, v], i) => (
        <motion.div
          key={k}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.3, ease: statEase }}
        >
          <GlassCard className="transition-shadow duration-300 hover:shadow-glass">
            <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
              {k}
            </p>
            <p className="font-display mt-2 text-3xl font-bold">{v}</p>
          </GlassCard>
        </motion.div>
      ))}
    </div>
  );
});
