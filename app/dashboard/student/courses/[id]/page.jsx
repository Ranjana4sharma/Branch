"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { RazorpayPay } from "@/components/forms/RazorpayPay";

export default function StudentCourseDetailPage() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [locked, setLocked] = useState(true);

  const load = useCallback(() => {
    if (!id) return;
    fetch(`/api/course/${id}`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setCourse(d.course || null));
    fetch(`/api/material?courseId=${id}`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((d) => {
        setMaterials(d.materials || []);
        setLocked(Boolean(d.locked));
      });
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (!course) {
    return <p className="text-slate-500">Loading…</p>;
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/student/courses"
        className="text-sm text-indigo-600 hover:underline"
      >
        ← All courses
      </Link>
      <GlassCard elevated>
        <h1 className="font-display text-2xl font-bold">{course.title}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          {course.description}
        </p>
        <p className="mt-4 font-semibold">₹{course.price}</p>
        {!course.unlocked && (
          <div className="mt-4">
            <RazorpayPay
              courseId={id}
              amountLabel={`₹${course.price}`}
              onSuccess={load}
            />
          </div>
        )}
      </GlassCard>
      <GlassCard>
        <h2 className="font-display text-lg font-semibold">Study materials</h2>
        {locked || !course.unlocked ? (
          <p className="mt-3 text-sm text-amber-600">
            Pay to unlock videos and documents.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {materials.map((m) => (
              <li
                key={m._id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] p-3"
              >
                <div>
                  <p className="font-medium">{m.title}</p>
                  <p className="text-xs uppercase text-slate-500">{m.type}</p>
                </div>
                <a
                  href={m.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-indigo-600"
                >
                  Open
                </a>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </div>
  );
}
