"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import {
  SimpleExamBuilder,
  useExamFormQuestions,
} from "@/components/exam/SimpleExamBuilder";

export default function BranchExamsPage() {
  const [courses, setCourses] = useState([]);
  const [courseSubjects, setCourseSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [title, setTitle] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("30");
  const [questions, setQuestions] = useExamFormQuestions();
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/course", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setCourses(d.courses || []));
    fetch("/api/exam", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setExams(d.exams || []));
  }, []);

  useEffect(() => {
    if (!courseId) {
      setCourseSubjects([]);
      setSubjectName("");
      return;
    }
    fetch(`/api/course/${courseId}`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        const subs = d.course?.subjects || [];
        setCourseSubjects(Array.isArray(subs) ? subs : []);
        setSubjectName("");
      });
  }, [courseId]);

  const create = async (e) => {
    e.preventDefault();
    setMsg("");
    setSaving(true);
    try {
      const res = await fetch("/api/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          courseId,
          title,
          subjectName: courseSubjects.length ? subjectName : "",
          questions,
          durationMinutes: Number(durationMinutes) || 30,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setTitle("");
      const r2 = await fetch("/api/exam", { credentials: "include" });
      const d2 = await r2.json();
      setExams(d2.exams || []);
      setMsg("Exam published.");
    } catch (err) {
      setMsg(err.message || "Error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <GlassCard className="transition-shadow duration-300 hover:shadow-glass">
        <h3 className="font-display text-lg font-semibold">Create exam (simple)</h3>
        <p className="mt-1 text-xs text-slate-500">
          Add questions and options—no JSON needed.
        </p>
        <form className="mt-4 space-y-4" onSubmit={create}>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Course</span>
            <select
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm transition"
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
          {courseSubjects.length > 0 && (
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Subject</span>
              <select
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm transition"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                required
              >
                <option value="">Select subject…</option>
                {courseSubjects.map((s) => (
                  <option key={`${s.name}-${s.order}`} value={(s.name || "").trim()}>
                    {s.name || "Subject"}
                  </option>
                ))}
              </select>
              <span className="text-xs text-slate-500">
                Exams are subject-wise when the course lists subjects (edit course to add).
              </span>
            </label>
          )}
          <Input
            label="Exam title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            label="Duration (minutes)"
            type="number"
            min={5}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
          />
          <div className="max-h-[60vh] overflow-y-auto rounded-xl border border-[var(--border)]/50 p-3">
            <SimpleExamBuilder questions={questions} setQuestions={setQuestions} />
          </div>
          {msg && (
            <p
              className={`text-sm ${msg.includes("published") ? "text-emerald-600" : "text-red-500"}`}
            >
              {msg}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? "Publishing…" : "Publish exam"}
          </Button>
        </form>
      </GlassCard>
      <GlassCard>
        <h3 className="font-display text-lg font-semibold">Existing</h3>
        <ul className="mt-4 space-y-2 text-sm">
          {exams.map((ex) => (
            <li
              key={ex._id}
              className="rounded-lg border border-[var(--border)] p-3 transition hover:bg-[var(--surface-elevated)]"
            >
              <span className="font-medium">{ex.title}</span>
              {ex.subjectName ? (
                <span className="ml-2 text-xs text-indigo-600 dark:text-indigo-400">
                  ({ex.subjectName})
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
