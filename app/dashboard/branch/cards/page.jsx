"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { uploadLocalFile } from "@/lib/uploadLocalFile";

const ProfessionalIdCard = dynamic(
  () =>
    import("@/components/cards/ProfessionalIdCard").then(
      (m) => m.ProfessionalIdCard
    ),
  {
    loading: () => (
      <Skeleton className="h-64 w-full max-w-md rounded-2xl" aria-busy />
    ),
    ssr: false,
  }
);

const ProfessionalAdmitCard = dynamic(
  () =>
    import("@/components/cards/ProfessionalAdmitCard").then(
      (m) => m.ProfessionalAdmitCard
    ),
  {
    loading: () => (
      <Skeleton className="h-72 w-full max-w-md rounded-2xl" aria-busy />
    ),
    ssr: false,
  }
);

export default function BranchCardsPage() {
  const [userId, setUserId] = useState("");
  const [examId, setExamId] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [programLabel, setProgramLabel] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [address, setAddress] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [venue, setVenue] = useState("Online");
  const [scheduleNote, setScheduleNote] = useState("");
  const [examDate, setExamDate] = useState("");
  const [reportingTime, setReportingTime] = useState("");
  const [instructions, setInstructions] = useState("");
  const [exams, setExams] = useState([]);
  const [idPreview, setIdPreview] = useState(null);
  const [idProfile, setIdProfile] = useState(null);
  const [idBranch, setIdBranch] = useState("");
  const [admitPreview, setAdmitPreview] = useState([]);
  const [admitProfile, setAdmitProfile] = useState(null);
  const [admitBranch, setAdmitBranch] = useState("");
  const [uploadBusy, setUploadBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/exam", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setExams(d.exams || []));
  }, []);

  useEffect(() => {
    if (!userId || userId.length < 10) {
      setIdPreview(null);
      setIdProfile(null);
      setIdBranch("");
      setAdmitPreview([]);
      setAdmitProfile(null);
      setAdmitBranch("");
      return;
    }
    const ac = new AbortController();
    const q = new URLSearchParams({ userId });
    (async () => {
      try {
        const [idRes, admitRes] = await Promise.all([
          fetch(`/api/cards/id?${q}`, {
            credentials: "include",
            signal: ac.signal,
          }),
          fetch(`/api/cards/admit?${q}`, {
            credentials: "include",
            signal: ac.signal,
          }),
        ]);
        const [d, admitData] = await Promise.all([idRes.json(), admitRes.json()]);
        if (ac.signal.aborted) return;
        setIdPreview(d.card);
        setIdProfile(d.profile);
        setIdBranch(d.branchName || "");
        setAdmitPreview(admitData.cards || []);
        setAdmitProfile(admitData.profile);
        setAdmitBranch(admitData.branchName || "");
      } catch (e) {
        if (e?.name === "AbortError") return;
      }
    })();
    return () => ac.abort();
  }, [userId]);

  const onPhotoFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploadBusy(true);
    setMsg("");
    try {
      const { path } = await uploadLocalFile(f, "id-photos");
      setPhotoUrl(path);
    } catch (err) {
      setMsg(err.message || "Upload failed");
    } finally {
      setUploadBusy(false);
    }
  };

  const genId = async (e) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/cards/id", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        userId,
        photoUrl,
        validUntil: validUntil || undefined,
        programLabel,
        bloodGroup,
        dateOfBirth,
        address,
        emergencyContact,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed");
      return;
    }
    setIdPreview(data.card);
    setMsg("ID card saved.");
  };

  const genAdmit = async (e) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/cards/admit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        userId,
        examId,
        venue,
        scheduleNote,
        examDate,
        reportingTime,
        instructions,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed");
      return;
    }
    const q = new URLSearchParams({ userId });
    const r2 = await fetch(`/api/cards/admit?${q}`, { credentials: "include" });
    const d2 = await r2.json();
    setAdmitPreview(d2.cards || []);
    setMsg("Admit card saved.");
  };

  const savedMerged = idPreview
    ? {
        ...idPreview,
        photoUrl: photoUrl || idPreview.photoUrl,
        programLabel: programLabel || idPreview.programLabel,
        bloodGroup: bloodGroup || idPreview.bloodGroup,
        dateOfBirth: dateOfBirth || idPreview.dateOfBirth,
        address: address || idPreview.address,
        emergencyContact: emergencyContact || idPreview.emergencyContact,
        validUntil: validUntil || idPreview.validUntil,
      }
    : null;

  const draftCard =
    !idPreview && idProfile
      ? {
          cardNumber: "PREVIEW — not saved yet",
          photoUrl,
          validUntil: validUntil ? new Date(validUntil) : null,
          programLabel,
          bloodGroup,
          dateOfBirth,
          address,
          emergencyContact,
        }
      : null;

  const displayIdCard = savedMerged || draftCard;

  return (
    <div className="grid gap-8 xl:grid-cols-2">
      <div className="space-y-6">
        <GlassCard>
          <h3 className="font-display text-lg font-semibold">ID card (issue)</h3>
          <p className="mt-1 text-xs text-slate-500">
            Student Mongo <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">userId</code>{" "}
            from dashboard → Students. Photo: upload image file only.
          </p>
          <form className="mt-4 grid gap-3" onSubmit={genId}>
            <Input
              label="Student user ID"
              value={userId}
              onChange={(e) => setUserId(e.target.value.trim())}
              required
            />
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Photo file</span>
              <input
                type="file"
                accept="image/*"
                className="block w-full text-xs"
                disabled={uploadBusy}
                onChange={onPhotoFile}
              />
            </label>
            {photoUrl ? (
              <p className="text-xs text-slate-500">Photo: saved — {photoUrl}</p>
            ) : null}
            <Input
              label="Valid until"
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
            />
            <Input
              label="Program / course label"
              value={programLabel}
              onChange={(e) => setProgramLabel(e.target.value)}
              placeholder="e.g. Class 12 Science"
            />
            <Input
              label="Blood group"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
            />
            <Input
              label="Date of birth"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              placeholder="DD-MM-YYYY"
            />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Address</span>
              <textarea
                className="min-h-[72px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm outline-none ring-indigo-500/30 focus:ring-2"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </label>
            <Input
              label="Emergency contact"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
            />
            <Button type="submit" disabled={uploadBusy}>
              Save ID card
            </Button>
          </form>
        </GlassCard>

        <GlassCard>
          <h3 className="font-display text-lg font-semibold">Admit card (issue)</h3>
          <form className="mt-4 grid gap-3" onSubmit={genAdmit}>
            <Input
              label="Student user ID"
              value={userId}
              onChange={(e) => setUserId(e.target.value.trim())}
              required
            />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Exam</span>
              <select
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm"
                value={examId}
                onChange={(e) => setExamId(e.target.value)}
                required
              >
                <option value="">Select exam…</option>
                {exams.map((ex) => (
                  <option key={ex._id} value={ex._id}>
                    {ex.title}
                    {ex.subjectName ? ` — ${ex.subjectName}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <Input label="Venue" value={venue} onChange={(e) => setVenue(e.target.value)} />
            <Input
              label="Exam date (text)"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              placeholder="e.g. 15 April 2026"
            />
            <Input
              label="Reporting time"
              value={reportingTime}
              onChange={(e) => setReportingTime(e.target.value)}
              placeholder="e.g. 9:30 AM"
            />
            <Input
              label="Schedule note"
              value={scheduleNote}
              onChange={(e) => setScheduleNote(e.target.value)}
            />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Instructions for candidate</span>
              <textarea
                className="min-h-[80px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm outline-none ring-indigo-500/30 focus:ring-2"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
              />
            </label>
            <Button type="submit">Save admit card</Button>
          </form>
        </GlassCard>

        {msg && (
          <p className="text-sm text-indigo-600 dark:text-indigo-400">{msg}</p>
        )}
      </div>

      <div className="space-y-8">
        <GlassCard className="no-print">
          <h3 className="font-display text-lg font-semibold">Live preview</h3>
          <p className="mt-1 text-xs text-slate-500">
            Enter a valid student userId to load saved cards. Form edits merge into ID preview
            before save.
          </p>
        </GlassCard>
        {displayIdCard && idProfile ? (
          <ProfessionalIdCard
            card={displayIdCard}
            profile={idProfile}
            branchName={idBranch}
            printId="branch-id-preview"
          />
        ) : (
          <p className="text-sm text-slate-500">
            Enter a valid student userId to load profile and preview.
          </p>
        )}
        {admitPreview.map((a) => (
          <ProfessionalAdmitCard
            key={a._id}
            admit={a}
            profile={admitProfile}
            branchName={admitBranch}
            printId={`branch-admit-${a._id}`}
          />
        ))}
      </div>
    </div>
  );
}
