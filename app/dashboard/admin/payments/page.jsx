"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";

export default function AdminPaymentsPage() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    fetch("/api/payment", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setRows(d.payments || []));
  }, []);

  return (
    <GlassCard>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="py-2">When</th>
              <th>User</th>
              <th>Course</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-[var(--border)]/60">
                <td className="py-2">{new Date(p.createdAt).toLocaleString()}</td>
                <td>{p.user?.email}</td>
                <td>{p.course?.title}</td>
                <td>₹{p.amount}</td>
                <td className="uppercase">{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
