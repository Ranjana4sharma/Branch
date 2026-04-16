"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CourseGridSkeleton } from "@/components/ui/PageSkeletons";
import { StudentCourseCard } from "@/components/student/StudentCourseCard";

export default function StudentCoursesClient({
  initialCourses,
  initialTotal,
  pageSize,
}) {
  const [courses, setCourses] = useState(initialCourses);
  const [total, setTotal] = useState(initialTotal);

  useEffect(() => {
    setCourses(initialCourses);
    setTotal(initialTotal);
  }, [initialCourses, initialTotal]);
  const [loading, setLoading] = useState(false);
  const acRef = useRef(null);

  useEffect(() => {
    return () => {
      acRef.current?.abort();
    };
  }, []);

  const fetchPage = useCallback(
    async (nextSkip, append) => {
      acRef.current?.abort();
      const ac = new AbortController();
      acRef.current = ac;
      setLoading(true);
      try {
        const r = await fetch(
          `/api/course?limit=${pageSize}&skip=${nextSkip}`,
          { credentials: "include", signal: ac.signal }
        );
        const d = await r.json();
        if (ac.signal.aborted) return;
        const rows = d.courses || [];
        setTotal(typeof d.total === "number" ? d.total : rows.length);
        if (append) setCourses((prev) => [...prev, ...rows]);
        else setCourses(rows);
      } catch (e) {
        if (e?.name === "AbortError") return;
      } finally {
        if (!ac.signal.aborted) setLoading(false);
      }
    },
    [pageSize]
  );

  const load = useCallback(() => {
    fetchPage(0, false);
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (courses.length >= total || loading) return;
    fetchPage(courses.length, true);
  }, [fetchPage, total, loading, courses.length]);

  const showSkeleton = loading && courses.length === 0;

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Pay to unlock full content. Locked rows still show pricing.
      </p>
      {showSkeleton ? (
        <CourseGridSkeleton count={6} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {courses.map((c) => (
            <StudentCourseCard key={c._id} course={c} onPaid={load} />
          ))}
        </div>
      )}
      {courses.length < total && !showSkeleton && (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="ghost"
            disabled={loading}
            onClick={loadMore}
          >
            {loading ? "Loading…" : "Load more courses"}
          </Button>
        </div>
      )}
    </div>
  );
}
