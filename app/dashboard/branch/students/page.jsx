"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { BranchStudentsTable } from "@/components/branch/BranchStudentsTable";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

export default function BranchStudentsPage() {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 380);

  const limit = 25;
  const loadAbortRef = useRef(null);

  const load = useCallback(async () => {
    loadAbortRef.current?.abort();
    const ac = new AbortController();
    loadAbortRef.current = ac;
    const params = new URLSearchParams({
      limit: String(limit),
      page: String(page),
    });
    if (debouncedSearch) params.set("q", debouncedSearch);
    try {
      const r = await fetch(`/api/admin/students?${params}`, {
        credentials: "include",
        signal: ac.signal,
      });
      const d = await r.json();
      setStudents(d.students || []);
      setTotal(typeof d.total === "number" ? d.total : 0);
    } catch (e) {
      if (e?.name === "AbortError") return;
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    return () => loadAbortRef.current?.abort();
  }, []);

  const verify = useCallback(
    async (id, flag) => {
      await fetch("/api/student/verify", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId: id, verifiedOnline: flag }),
      });
      load();
    },
    [load]
  );

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <div className="space-y-6">
      <GlassCard>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Input
            label="Search name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Type to filter…"
            className="sm:max-w-xs"
          />
          <p className="text-xs text-slate-500">
            {total} student{total !== 1 ? "s" : ""} · page {page} / {totalPages}
          </p>
        </div>
        <BranchStudentsTable students={students} onToggleVerify={verify} />
        <div className="mt-4 flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={!canPrev}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={!canNext}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </GlassCard>
    </div>
  );
}
