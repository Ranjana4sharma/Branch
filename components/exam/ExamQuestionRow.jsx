"use client";

import { memo } from "react";
import { Button } from "@/components/ui/Button";

export const ExamQuestionRow = memo(function ExamQuestionRow({
  index,
  question,
  onChange,
  onRemove,
  canRemove,
}) {
  const set = (patch) => onChange({ ...question, ...patch });

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/50 p-4 transition duration-200 ease-out hover:shadow-glass">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
          Q{index + 1}
        </span>
        {canRemove && (
          <Button
            type="button"
            variant="danger"
            className="py-1 text-xs"
            onClick={() => onRemove(index)}
          >
            Remove
          </Button>
        )}
      </div>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Question</span>
        <textarea
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm outline-none ring-indigo-500/30 focus:ring-2"
          rows={2}
          value={question.prompt}
          onChange={(e) => set({ prompt: e.target.value })}
          placeholder="e.g. Capital of India?"
        />
      </label>
      <p className="text-xs text-slate-500">Correct answer: select the radio</p>
      <div className="grid gap-2">
        {question.options.map((opt, oi) => (
          <div key={oi} className="flex items-center gap-3">
            <input
              type="radio"
              name={`correct-q-${index}`}
              checked={question.answerIndex === oi}
              onChange={() => set({ answerIndex: oi })}
              className="h-4 w-4 accent-indigo-600"
            />
            <input
              type="text"
              className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm outline-none ring-indigo-500/30 focus:ring-2"
              placeholder={`Option ${oi + 1}`}
              value={opt}
              onChange={(e) => {
                const next = [...question.options];
                next[oi] = e.target.value;
                set({ options: next });
              }}
            />
          </div>
        ))}
      </div>
      <label className="flex max-w-[140px] flex-col gap-1">
        <span className="text-sm font-medium">Marks</span>
        <input
          type="number"
          min={1}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm"
          value={question.marks}
          onChange={(e) => set({ marks: Math.max(1, Number(e.target.value) || 1) })}
        />
      </label>
    </div>
  );
});
