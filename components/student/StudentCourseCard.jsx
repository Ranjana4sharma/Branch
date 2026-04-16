"use client";

import { memo, useCallback } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { RazorpayPay } from "@/components/forms/RazorpayPay";

function StudentCourseCardInner({ course, onPaid }) {
  const unlocked = Boolean(course.unlocked);

  const handleSuccess = useCallback(() => {
    onPaid?.();
  }, [onPaid]);

  return (
    <GlassCard className="transition-shadow duration-300 hover:shadow-glass">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-semibold">{course.title}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
            {course.description}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
            unlocked
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              : "bg-amber-500/15 text-amber-800 dark:text-amber-200"
          }`}
        >
          {unlocked ? "Unlocked" : "Locked"}
        </span>
      </div>
      <p className="mt-4 font-semibold text-indigo-600 dark:text-indigo-300">
        ₹{course.price}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link prefetch href={`/dashboard/student/courses/${course._id}`}>
          <button
            type="button"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium transition hover:bg-[var(--surface-elevated)]"
          >
            Open
          </button>
        </Link>
        {!unlocked && (
          <RazorpayPay
            courseId={course._id}
            amountLabel={`₹${course.price}`}
            onSuccess={handleSuccess}
          />
        )}
      </div>
    </GlassCard>
  );
}

export const StudentCourseCard = memo(StudentCourseCardInner);
