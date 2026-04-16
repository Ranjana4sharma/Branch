"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";

export default function StudentExamsPage() {
  const [exams, setExams] = useState([]);

  useEffect(() => {
    fetch("/api/exam", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setExams(d.exams || []));
  }, []);

  const groups = useMemo(() => {
    const map = new Map();
    for (const e of exams) {
      const courseTitle =
        typeof e.courseId === "object" && e.courseId?.title
          ? e.courseId.title
          : "Course";
      const sub = (e.subjectName || "").trim();
      const key = sub ? `${courseTitle} · ${sub}` : courseTitle;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(e);
    }
    return Array.from(map.entries());
  }, [exams]);

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Exams appear only for courses you have fully paid for. Lists are grouped by course and
        subject.
      </p>
      {groups.length === 0 && (
        <p className="text-sm text-slate-500">No exams available yet.</p>
      )}
      {groups.map(([label, list]) => (
        <section key={label}>
          <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {list.map((e) => (
              <GlassCard key={e._id}>
                <h3 className="font-display text-lg font-semibold">{e.title}</h3>
                {e.subjectName ? (
                  <p className="mt-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    Subject: {e.subjectName}
                  </p>
                ) : null}
                <p className="mt-1 text-xs text-slate-500">Duration {e.durationMinutes} min</p>
                <Link
                  href={`/dashboard/student/exams/${e._id}`}
                  className="mt-4 inline-block text-sm font-semibold text-indigo-600"
                >
                  Start attempt →
                </Link>
              </GlassCard>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
