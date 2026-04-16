"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function StudentRefundsPage() {
  const [requests, setRequests] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [reason, setReason] = useState("");

  const load = () =>
    fetch("/api/refund", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setRequests(d.requests || []));

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    await fetch("/api/refund", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ courseId, reason }),
    });
    setCourseId("");
    setReason("");
    load();
  };

  return (
    <div className="space-y-8">
      <GlassCard>
        <h3 className="font-display text-lg font-semibold">Request refund</h3>
        <form className="mt-4 space-y-3" onSubmit={submit}>
          <Input
            label="Course ID"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            required
          />
          <Input
            label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <Button type="submit">Submit</Button>
        </form>
      </GlassCard>
      <GlassCard>
        <h3 className="font-display text-lg font-semibold">Your requests</h3>
        <ul className="mt-4 space-y-2 text-sm">
          {requests.map((r) => (
            <li key={r._id} className="flex justify-between gap-2 border-b border-[var(--border)] py-2">
              <span>{r.courseId?.title || r.courseId}</span>
              <span className="font-semibold uppercase">{r.status}</span>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
