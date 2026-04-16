"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

export default function AdminStudentsPage() {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 380);
  const limit = 30;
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
    return () => loadAbortRef.current?.abort();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <GlassCard>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <Input
          label="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Name or email…"
          className="sm:max-w-sm"
        />
        <p className="text-xs text-slate-500">
          {total} total · page {page} / {totalPages}
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="py-2">Name</th>
              <th>Email</th>
              <th>Branch</th>
              <th>Verified</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id} className="border-b border-[var(--border)]/60">
                <td className="py-2">{s.name}</td>
                <td>{s.email}</td>
                <td className="font-mono text-xs">{s.branchId}</td>
                <td>{s.verifiedOnline ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Previous
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </GlassCard>
  );
}
