"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

export default function ExamAttemptPage() {
  const { id } = useParams();
  const router = useRouter();
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetch(`/api/exam/${id}`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        setExam(d.exam || null);
        setAnswers(Array(d.exam?.questions?.length || 0).fill(-1));
      });
  }, [id]);

  const submit = async () => {
    const res = await fetch(`/api/exam/${id}/attempt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ answers }),
    });
    const data = await res.json();
    if (res.ok) setResult(data.attempt);
  };

  if (!exam) return <p className="text-slate-500">Loading…</p>;
  if (result) {
    return (
      <GlassCard elevated>
        <h2 className="font-display text-xl font-semibold">Submitted</h2>
        <p className="mt-2">
          Score {result.score} / {result.maxScore}
        </p>
        <Button className="mt-4" type="button" onClick={() => router.back()}>
          Back
        </Button>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-4">
      <GlassCard elevated>
        <h1 className="font-display text-2xl font-bold">{exam.title}</h1>
        {exam.subjectName ? (
          <p className="mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">
            Subject: {exam.subjectName}
          </p>
        ) : null}
        <p className="text-sm text-slate-500">{exam.durationMinutes} minutes</p>
      </GlassCard>
      {exam.questions.map((q, qi) => (
        <GlassCard key={qi}>
          <p className="font-medium">
            {qi + 1}. {q.prompt}
          </p>
          <div className="mt-3 space-y-2">
            {q.options.map((opt, oi) => (
              <label
                key={oi}
                className="flex cursor-pointer items-center gap-2 text-sm"
              >
                <input
                  type="radio"
                  name={`q-${qi}`}
                  checked={answers[qi] === oi}
                  onChange={() => {
                    const next = [...answers];
                    next[qi] = oi;
                    setAnswers(next);
                  }}
                />
                {opt}
              </label>
            ))}
          </div>
        </GlassCard>
      ))}
      <Button type="button" onClick={submit}>
        Submit exam
      </Button>
    </div>
  );
}
