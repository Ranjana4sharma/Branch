"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { uploadLocalFile } from "@/lib/uploadLocalFile";

export default function BranchMaterialsPage() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [filePath, setFilePath] = useState("");
  const [type, setType] = useState("video");
  const [uploading, setUploading] = useState(false);
  const [hint, setHint] = useState("");

  useEffect(() => {
    fetch("/api/course", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setCourses(d.courses || []));
  }, []);

  const onPickFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setHint("");
    setFilePath("");
    try {
      const { path } = await uploadLocalFile(file, "materials");
      setFilePath(path);
      setHint("File saved on server.");
    } catch (err) {
      setHint(err.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!filePath) {
      setHint("Upload a file first.");
      return;
    }
    await fetch("/api/material", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ courseId, title, url: filePath, type }),
    });
    setTitle("");
    setFilePath("");
    setHint("Saved.");
  };

  return (
    <GlassCard className="max-w-xl transition-shadow duration-300 hover:shadow-glass">
      <h3 className="font-display text-lg font-semibold">Study materials</h3>
      <p className="mt-1 text-xs text-slate-500">
        Upload video or document — file is stored on this server (no external links).
      </p>
      <form className="mt-4 space-y-3" onSubmit={submit}>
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
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Type</span>
          <select
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="video">video</option>
            <option value="pdf">pdf</option>
            <option value="doc">doc</option>
          </select>
        </label>
        <div className="rounded-xl border border-dashed border-[var(--border)] p-4">
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
            Upload file
          </p>
          <input
            type="file"
            accept={type === "video" ? "video/*" : "application/pdf,.doc,.docx"}
            className="mt-2 w-full text-sm"
            disabled={uploading}
            onChange={onPickFile}
          />
          <p className="mt-1 text-xs text-slate-500">
            {uploading ? "Uploading…" : filePath || "Choose a file before saving."}
          </p>
        </div>
        {hint && <p className="text-xs text-slate-600 dark:text-slate-300">{hint}</p>}
        <Button type="submit" disabled={uploading || !filePath}>
          Save material
        </Button>
      </form>
    </GlassCard>
  );
}
