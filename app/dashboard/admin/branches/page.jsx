"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

export default function AdminBranchesPage() {
  const [rows, setRows] = useState([]);

  const load = () =>
    fetch("/api/admin/branches", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setRows(d.branches || []));

  useEffect(() => {
    load();
  }, []);

  const approve = async (id, flag) => {
    await fetch("/api/admin/branches", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ branchId: id, approved: flag }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <GlassCard>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className="py-2">Name</th>
                <th>Owner</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b._id} className="border-b border-[var(--border)]/60">
                  <td className="py-2">{b.name}</td>
                  <td>{b.ownerId?.email}</td>
                  <td>{b.approved ? "Approved" : "Pending"}</td>
                  <td>
                    <Button
                      type="button"
                      variant="ghost"
                      className="py-1 text-xs"
                      onClick={() => approve(b._id, !b.approved)}
                    >
                      Toggle
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
