"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

export default function BranchRefundsPage() {
  const [rows, setRows] = useState([]);

  const load = () =>
    fetch("/api/refund", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setRows(d.requests || []));

  useEffect(() => {
    load();
  }, []);

  const decide = async (id, status) => {
    await fetch("/api/refund", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ requestId: id, status }),
    });
    load();
  };

  return (
    <GlassCard>
      <h3 className="font-display text-lg font-semibold">Refund queue</h3>
      <ul className="mt-4 space-y-3 text-sm">
        {rows.map((r) => (
          <li key={r._id} className="rounded-xl border border-[var(--border)] p-3">
            <p>
              {r.userId?.name} — {r.courseId?.title}
            </p>
            <p className="text-xs uppercase">{r.status}</p>
            {r.status === "pending" && (
              <div className="mt-2 flex gap-2">
                <Button type="button" className="py-1 text-xs" onClick={() => decide(r._id, "approved")}>
                  Approve
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="py-1 text-xs"
                  onClick={() => decide(r._id, "rejected")}
                >
                  Reject
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}
