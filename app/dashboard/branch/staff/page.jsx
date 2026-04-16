"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function BranchStaffPage() {
  const [staff, setStaff] = useState([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [salary, setSalary] = useState("");

  const load = () =>
    fetch("/api/staff", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setStaff(d.staff || []));

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, role, salary }),
    });
    setName("");
    setRole("");
    setSalary("");
    load();
  };

  const mark = async (id) => {
    await fetch("/api/staff", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        id,
        attendanceDay: new Date().toISOString(),
        present: true,
      }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <GlassCard>
        <h3 className="font-display text-lg font-semibold">Add staff</h3>
        <form className="mt-4 flex flex-wrap gap-3" onSubmit={add}>
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Role" value={role} onChange={(e) => setRole(e.target.value)} />
          <Input label="Salary" type="number" value={salary} onChange={(e) => setSalary(e.target.value)} />
          <Button type="submit" className="self-end">
            Add
          </Button>
        </form>
      </GlassCard>
      <GlassCard>
        <h3 className="font-display text-lg font-semibold">Roster</h3>
        <ul className="mt-4 space-y-3 text-sm">
          {staff.map((s) => (
            <li
              key={s._id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] p-3"
            >
              <div>
                <p className="font-semibold">{s.name}</p>
                <p className="text-xs text-slate-500">
                  {s.role} · ₹{s.salary} · logs {s.attendance?.length || 0}
                </p>
              </div>
              <Button type="button" variant="ghost" className="py-1 text-xs" onClick={() => mark(s._id)}>
                Mark today
              </Button>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
