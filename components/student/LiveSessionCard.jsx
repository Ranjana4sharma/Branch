"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

const ease = [0.22, 1, 0.36, 1];

function LiveSessionCardInner({ session, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.32,
        delay: Math.min(index * 0.04, 0.32),
        ease,
      }}
    >
      <GlassCard className="h-full transition-shadow duration-300 hover:shadow-glass">
        <p className="text-xs font-semibold uppercase text-indigo-500">
          {new Date(session.scheduledAt).toLocaleString()}
        </p>
        <h3 className="font-display mt-2 text-lg font-semibold">{session.title}</h3>
        {session.description && (
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {session.description}
          </p>
        )}
        <p className="mt-2 text-xs text-slate-500">
          {session.durationMinutes} min · {session.provider || "meeting"}
        </p>
        <a href={session.meetingUrl} target="_blank" rel="noopener noreferrer">
          <Button className="mt-4 w-full">Join live class</Button>
        </a>
      </GlassCard>
    </motion.div>
  );
}

export const LiveSessionCard = memo(LiveSessionCardInner);
