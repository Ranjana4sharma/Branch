"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function AdminNoticesPage() {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const load = () =>
    fetch("/api/notice", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setItems(d.notices || []));

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    await fetch("/api/notice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ title, body, global: true }),
    });
    setTitle("");
    setBody("");
    load();
  };

  return (
    <div className="space-y-6">
      <GlassCard>
        <h3 className="font-display text-lg font-semibold">Broadcast notice</h3>
        <form className="mt-4 space-y-3" onSubmit={submit}>
          <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Body</span>
            <textarea
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </label>
          <Button type="submit">Post globally</Button>
        </form>
      </GlassCard>
      <GlassCard>
        <ul className="space-y-3 text-sm">
          {items.map((n) => (
            <li key={n._id}>
              <span className="font-semibold">{n.title}</span>{" "}
              {n.global && (
                <span className="text-xs uppercase text-indigo-500">Global</span>
              )}
              <p>{n.body}</p>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
