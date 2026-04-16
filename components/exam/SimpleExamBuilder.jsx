"use client";

import { useCallback, useState } from "react";
import { ExamQuestionRow } from "@/components/exam/ExamQuestionRow";
import { Button } from "@/components/ui/Button";

export function emptyQuestion() {
  return {
    prompt: "",
    options: ["", "", "", ""],
    answerIndex: 0,
    marks: 1,
  };
}

export function SimpleExamBuilder({ questions, setQuestions }) {
  const add = useCallback(() => {
    setQuestions((q) => [...q, emptyQuestion()]);
  }, [setQuestions]);

  const remove = useCallback(
    (i) => {
      setQuestions((q) => (q.length <= 1 ? q : q.filter((_, j) => j !== i)));
    },
    [setQuestions]
  );

  const update = useCallback(
    (i, patch) => {
      setQuestions((q) => q.map((row, j) => (j === i ? patch : row)));
    },
    [setQuestions]
  );

  return (
    <div className="space-y-4">
      {questions.map((q, i) => (
        <ExamQuestionRow
          key={i}
          index={i}
          question={q}
          onChange={(next) => update(i, next)}
          onRemove={remove}
          canRemove={questions.length > 1}
        />
      ))}
      <Button type="button" variant="ghost" className="w-full" onClick={add}>
        + Add question
      </Button>
    </div>
  );
}

/** Hook for exam form state */
export function useExamFormQuestions() {
  return useState([emptyQuestion()]);
}
