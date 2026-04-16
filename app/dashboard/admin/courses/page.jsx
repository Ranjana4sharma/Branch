"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [branches, setBranches] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [branchId, setBranchId] = useState("");

  useEffect(() => {
    fetch("/api/course", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setCourses(d.courses || []));
    fetch("/api/admin/branches", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setBranches(d.branches || []));
  }, []);

  const create = async (e) => {
    e.preventDefault();
    await fetch("/api/course", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        title,
        description,
        price: Number(price),
        branchId,
        subjects: [],
      }),
    });
    setTitle("");
    setDescription("");
    setPrice("");
    const res = await fetch("/api/course", { credentials: "include" });
    const d = await res.json();
    setCourses(d.courses || []);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <GlassCard>
        <h3 className="font-display text-lg font-semibold">Create (global)</h3>
        <form className="mt-4 space-y-3" onSubmit={create}>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Branch</span>
            <select
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm"
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              required
            >
              <option value="">Select…</option>
              {branches.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Input label="Price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />
          <Button type="submit">Create</Button>
        </form>
      </GlassCard>
      <div className="space-y-3">
        {courses.map((c) => (
          <GlassCard key={c._id}>
            <p className="font-semibold">{c.title}</p>
            <p className="text-xs text-slate-500">Branch {c.branchId}</p>
            <p className="text-sm">₹{c.price}</p>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
