"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { uploadLocalFile } from "@/lib/uploadLocalFile";

export default function AdminGalleryPage() {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("photo");
  const [path, setPath] = useState("");
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState("");

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    setHint("");
    setPath("");
    try {
      const res = await uploadLocalFile(f, "gallery");
      setPath(res.path);
      const m = (res.mime || "").toLowerCase();
      if (m.startsWith("video/")) setType("video");
      else if (m.startsWith("image/")) setType("photo");
      setHint("Uploaded — type matches your file.");
    } catch (err) {
      setHint(err.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!path) {
      setHint("Upload a file first.");
      return;
    }
    setBusy(true);
    setHint("");
    try {
      const res = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title, url: path, type, featured: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setHint(data.error || "Could not publish — try again.");
        return;
      }
      setTitle("");
      setPath("");
      setHint("Published.");
    } catch {
      setHint("Network error while publishing.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassCard className="max-w-md">
      <h3 className="font-display text-lg font-semibold">Global gallery item</h3>
      <p className="mt-1 text-xs text-slate-500">Upload image or video — no external links.</p>
      <form className="mt-4 space-y-3" onSubmit={submit}>
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Type</span>
          <select
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="photo">photo</option>
            <option value="video">video</option>
          </select>
        </label>
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium">File</span>
          <input
            type="file"
            accept={
              type === "video"
                ? "video/mp4,video/webm,video/quicktime,video/*,.mov,.m4v,.ogv"
                : "image/*,image/heic,image/heif,.heic,.heif,.avif,.jfif"
            }
            className="block w-full text-xs"
            disabled={busy}
            onChange={onFile}
          />
        </label>
        {path ? <p className="text-xs text-slate-500">{path}</p> : null}
        {hint && <p className="text-xs text-slate-600 dark:text-slate-300">{hint}</p>}
        <Button type="submit" disabled={busy || !path}>
          Publish
        </Button>
      </form>
    </GlassCard>
  );
}
