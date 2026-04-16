"use client";

export function ProfessionalAdmitCard({
  admit,
  profile,
  branchName,
  printId = "admit-card-print",
}) {
  if (!admit) return null;
  const exam = admit.examId;
  const title = exam?.title || "Examination";
  const subject = exam?.subjectName?.trim();
  const courseTitle = exam?.courseId?.title || "—";
  const duration = exam?.durationMinutes;
  const name = profile?.name || "—";
  const email = profile?.email || "—";

  return (
    <div
      id={printId}
      className="print-card mx-auto w-full max-w-[480px] overflow-hidden rounded-2xl border-2 border-slate-800 bg-white text-slate-900 shadow-2xl print:shadow-none dark:bg-slate-950 dark:text-slate-100 dark:border-slate-600"
    >
      <div className="border-b-4 border-amber-500 bg-gradient-to-r from-slate-900 to-slate-800 px-5 py-4 text-white">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-300">
          Hall ticket / Admit card
        </p>
        <h2 className="font-display mt-1 text-xl font-bold">{branchName || "Institute"}</h2>
        <p className="mt-1 text-xs text-slate-300">Official examination entry document</p>
      </div>

      <div className="space-y-4 p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Box label="Candidate name" value={name} large />
          <Box label="Roll number" value={admit.rollNumber} mono accent />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Box label="Email" value={email} small wide />
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/50">
          <p className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
            Examination
          </p>
          <p className="font-display mt-1 text-lg font-semibold">{title}</p>
          {subject ? (
            <p className="mt-1 text-sm text-indigo-600 dark:text-indigo-400">
              Subject: {subject}
            </p>
          ) : null}
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Course: {courseTitle}</p>
          {duration != null ? (
            <p className="mt-1 text-xs text-slate-500">Duration: {duration} minutes</p>
          ) : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Box label="Date" value={admit.examDate || "—"} />
          <Box label="Reporting time" value={admit.reportingTime || "—"} />
          <Box label="Venue" value={admit.venue || "—"} wide />
          <Box label="Instructions" value={admit.scheduleNote || "—"} wide small />
        </div>
        {admit.instructions ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-3 text-xs leading-relaxed text-slate-600 dark:border-slate-600 dark:text-slate-400">
            <p className="font-semibold text-slate-800 dark:text-slate-200">Additional notes</p>
            <p className="mt-1 whitespace-pre-wrap">{admit.instructions}</p>
          </div>
        ) : null}
        <p className="text-[10px] leading-relaxed text-slate-500">
          Bring a valid photo ID and arrive at least 15 minutes before reporting time. Electronic
          devices may be prohibited as per invigilator instructions.
        </p>
      </div>
    </div>
  );
}

function Box({ label, value, large, small, mono, accent, wide }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p
        className={`mt-0.5 text-slate-900 dark:text-slate-100 ${large ? "font-display text-lg font-semibold" : ""} ${small ? "text-xs" : "text-sm"} ${mono ? "font-mono font-semibold" : ""} ${accent ? "text-indigo-600 dark:text-indigo-400" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
