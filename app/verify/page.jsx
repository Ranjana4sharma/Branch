"use client";

import { useState } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function VerifyPage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [err, setErr] = useState("");

  const verify = async (e) => {
    e.preventDefault();
    setErr("");
    setResult(null);
    const res = await fetch(`/api/certificate/verify?code=${encodeURIComponent(code)}`);
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || "Error");
      return;
    }
    setResult(data);
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 md:px-8 md:py-14">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          prefetch
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-bold text-violet-600 shadow-sm transition hover:border-violet-400/35 dark:text-violet-300"
        >
          ← Home
        </Link>
        <ThemeToggle />
      </div>
      <h1 className="font-display text-4xl font-bold tracking-tight">
        Certificate verification
      </h1>
      <GlassCard className="mt-8">
        <form onSubmit={verify} className="space-y-4">
          <Input
            label="Certificate ID"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste ID from certificate"
            required
          />
          {err && <p className="text-sm text-red-500">{err}</p>}
          <Button type="submit" className="w-full">
            Verify
          </Button>
        </form>
        {result?.valid && (
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
            <p className="font-semibold text-emerald-700 dark:text-emerald-300">
              Valid certificate
            </p>
            <p className="mt-2">Learner: {result.studentName}</p>
            <p>Course: {result.courseTitle}</p>
            <p>Institute: {result.branchName}</p>
            <p className="text-xs text-slate-500">
              Issued {result.issuedAt && new Date(result.issuedAt).toLocaleString()}
            </p>
            {result.documentUrl ? (
              <p className="mt-3">
                <a
                  href={result.documentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-indigo-600 underline"
                >
                  View uploaded certificate file
                </a>
              </p>
            ) : null}
          </div>
        )}
        {result && !result.valid && (
          <p className="mt-4 text-sm text-red-500">No certificate found.</p>
        )}
      </GlassCard>
    </div>
  );
}
