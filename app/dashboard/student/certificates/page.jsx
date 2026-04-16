"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
export default function StudentCertificatesPage() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    fetch("/api/certificate/me", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setRows(d.certificates || []));
  }, []);

  const isPdf = (url) => /\.pdf(\?|$)/i.test(url || "");

  return (
    <div className="space-y-4">
      {rows.map((c) => (
        <GlassCard key={c._id}>
          <p className="text-xs uppercase text-indigo-500">Certificate</p>
          <h3 className="font-display text-lg font-semibold">
            {c.courseTitle || c.courseId?.title}
          </h3>
          <p className="mt-2 font-mono text-sm">{c.certificateId}</p>
          {c.documentUrl ? (
            <div className="mt-4 space-y-2">
              {isPdf(c.documentUrl) ? (
                <a
                  href={c.documentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-[var(--surface-elevated)]"
                >
                  Open certificate (PDF)
                </a>
              ) : (
                <a
                  href={c.documentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block overflow-hidden rounded-xl border border-[var(--border)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.documentUrl} alt="Certificate" className="max-h-64 w-full object-contain bg-slate-50 dark:bg-slate-900" />
                </a>
              )}
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-500">Digital file not uploaded by institute yet.</p>
          )}
          <p className="mt-3 text-xs text-slate-500">Verify publicly at /verify</p>
        </GlassCard>
      ))}
      {rows.length === 0 && (
        <p className="text-sm text-slate-500">No certificates yet.</p>
      )}
    </div>
  );
}
