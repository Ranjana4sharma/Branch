"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";
import { buildJitsiRoomUrl } from "@/lib/jitsiRoom";

export default function BranchLiveClassesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [provider, setProvider] = useState("custom");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const ac = new AbortController();
    const { signal } = ac;
    (async () => {
      try {
        const [courseRes, liveRes] = await Promise.all([
          fetch("/api/course", { credentials: "include", signal }),
          fetch("/api/live-class", { credentials: "include", signal }),
        ]);
        const [cd, ld] = await Promise.all([courseRes.json(), liveRes.json()]);
        if (signal.aborted) return;
        setCourses(cd.courses || []);
        setSessions(ld.sessions || []);
      } catch (e) {
        if (e?.name === "AbortError") return;
      }
    })();
    return () => ac.abort();
  }, []);

  const fillJitsi = () => {
    if (!title.trim()) {
      setMsg("Add a title first for room name.");
      return;
    }
    const url = buildJitsiRoomUrl(user?.branchId, title);
    setMeetingUrl(url);
    setProvider("jitsi");
    setMsg("Jitsi link generated — free browser class.");
  };

  const create = async (e) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/live-class", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        courseId,
        title,
        description,
        meetingUrl,
        scheduledAt,
        durationMinutes: Number(durationMinutes) || 60,
        provider,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed");
      return;
    }
    setTitle("");
    setDescription("");
    setMeetingUrl("");
    try {
      const r = await fetch("/api/live-class", { credentials: "include" });
      const d = await r.json();
      setSessions(d.sessions || []);
    } catch {
      /* ignore */
    }
    setMsg("Live class scheduled.");
  };

  const remove = async (id) => {
    await fetch(`/api/live-class/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    try {
      const r = await fetch("/api/live-class", { credentials: "include" });
      const d = await r.json();
      setSessions(d.sessions || []);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <GlassCard className="transition-shadow duration-300 hover:shadow-glass">
        <h3 className="font-display text-lg font-semibold">Schedule live class</h3>
        <p className="mt-1 text-xs text-slate-500">
          Zoom / Google Meet link paste karo, ya Jitsi se free room banao.
        </p>
        <form className="mt-4 space-y-3" onSubmit={create}>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Course</span>
            <select
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              required
            >
              <option value="">Select…</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
          <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Description</span>
            <textarea
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="ghost" onClick={fillJitsi}>
              Generate Jitsi room
            </Button>
          </div>
          <Input
            label="Meeting URL"
            value={meetingUrl}
            onChange={(e) => setMeetingUrl(e.target.value)}
            placeholder="https://zoom.us/... or meet.google.com/..."
            required
          />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Start time</span>
            <input
              type="datetime-local"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              required
            />
          </label>
          <Input
            label="Duration (minutes)"
            type="number"
            min={15}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
          />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Provider</span>
            <select
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
            >
              <option value="custom">Other / link</option>
              <option value="jitsi">Jitsi</option>
              <option value="zoom">Zoom</option>
              <option value="meet">Google Meet</option>
            </select>
          </label>
          {msg && <p className="text-sm text-indigo-600 dark:text-indigo-300">{msg}</p>}
          <Button type="submit">Save live class</Button>
        </form>
      </GlassCard>
      <GlassCard>
        <h3 className="font-display text-lg font-semibold">Upcoming</h3>
        <ul className="mt-4 space-y-3 text-sm">
          {sessions.map((s) => (
            <li
              key={s._id}
              className="rounded-xl border border-[var(--border)] p-3 transition hover:bg-[var(--surface-elevated)]"
            >
              <p className="font-semibold">{s.title}</p>
              <p className="text-xs text-slate-500">
                {new Date(s.scheduledAt).toLocaleString()} · {s.durationMinutes} min
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <a
                  href={s.meetingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600"
                >
                  Open link
                </a>
                <Button
                  type="button"
                  variant="ghost"
                  className="py-0.5 text-xs text-red-600"
                  onClick={() => remove(s._id)}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
