"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { uploadLocalFile } from "@/lib/uploadLocalFile";

export default function BranchCertificatesPage() {
  const [userId, setUserId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [documentPath, setDocumentPath] = useState("");
  const [lastCertId, setLastCertId] = useState("");
  const [lastMongoId, setLastMongoId] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    setMsg("");
    setDocumentPath("");
    try {
      const { path } = await uploadLocalFile(f, "certificates");
      setDocumentPath(path);
      setMsg("File uploaded on server.");
    } catch (err) {
      setMsg(err.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const issue = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!documentPath) {
      setMsg("Upload the certificate file first.");
      return;
    }
    const res = await fetch("/api/certificate/issue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        userId,
        courseId,
        examPassed: true,
        documentUrl: documentPath,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed");
      return;
    }
    const c = data.certificate;
    setLastCertId(c?.certificateId || "");
    setLastMongoId(String(c?._id || ""));
    setMsg(`Saved. Certificate ID: ${c?.certificateId || "—"}`);
  };

  const patchDoc = async () => {
    if (!lastMongoId || !documentPath) {
      setMsg("Issue a certificate first, then upload a new file and tap update.");
      return;
    }
    const res = await fetch(`/api/certificate/${lastMongoId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ documentUrl: documentPath }),
    });
    const data = await res.json();
    if (!res.ok) setMsg(data.error || "Update failed");
    else setMsg("Certificate file updated.");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <GlassCard className="max-w-lg lg:max-w-none">
        <h3 className="font-display text-lg font-semibold">Issue certificate</h3>
        <p className="mt-1 text-xs text-slate-500">
          Upload PDF or image only (stored on this server). Re-issue with a new file replaces the
          file for that student + course.
        </p>
        <form className="mt-4 space-y-3" onSubmit={issue}>
          <Input
            label="Student user ID"
            value={userId}
            onChange={(e) => setUserId(e.target.value.trim())}
            required
          />
          <Input
            label="Course ID"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value.trim())}
            required
          />
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Certificate file</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              className="block w-full text-xs"
              disabled={busy}
              onChange={onFile}
            />
          </label>
          {documentPath ? (
            <p className="text-xs text-slate-600 dark:text-slate-400">{documentPath}</p>
          ) : null}
          <Button type="submit" disabled={busy || !documentPath}>
            Issue / sync
          </Button>
        </form>
        {lastMongoId ? (
          <div className="mt-4 border-t border-[var(--border)] pt-4">
            <p className="text-xs text-slate-500">Last issued row (Mongo): {lastMongoId}</p>
            <p className="font-mono text-xs text-slate-600 dark:text-slate-400">{lastCertId}</p>
            <Button type="button" variant="ghost" className="mt-2" onClick={patchDoc}>
              Update file only
            </Button>
          </div>
        ) : null}
        {msg && <p className="mt-3 text-sm text-indigo-600 dark:text-indigo-400">{msg}</p>}
      </GlassCard>
    </div>
  );
}
