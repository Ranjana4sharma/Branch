"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function BranchCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [subjects, setSubjects] = useState("");

  const load = () =>
    fetch("/api/course", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setCourses(d.courses || []));

  useEffect(() => {
    load();
  }, []);

  const create = async (e) => {
    e.preventDefault();
    const subj = subjects
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ name }));
    await fetch("/api/course", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        title,
        description,
        price: Number(price),
        subjects: subj,
      }),
    });
    setTitle("");
    setDescription("");
    setPrice("");
    setSubjects("");
    load();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <GlassCard>
        <h3 className="font-display text-lg font-semibold">New course</h3>
        <form className="mt-4 space-y-3" onSubmit={create}>
          <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Description</span>
            <textarea
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <Input
            label="Price (INR)"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <Input
            label="Subjects (comma separated)"
            value={subjects}
            onChange={(e) => setSubjects(e.target.value)}
          />
          <Button type="submit">Create</Button>
        </form>
      </GlassCard>
      <div className="space-y-3">
        {courses.map((c) => (
          <GlassCard key={c._id}>
            <p className="font-semibold">{c.title}</p>
            <p className="text-sm text-slate-500">₹{c.price}</p>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
