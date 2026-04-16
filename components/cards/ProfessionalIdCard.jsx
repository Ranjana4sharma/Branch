"use client";

/**
 * CR80-style institutional ID — print-friendly.
 * Pass `printId` for window.print() targeting via CSS.
 */
export function ProfessionalIdCard({ card, profile, branchName, printId = "id-card-print" }) {
  if (!card) return null;
  const name = profile?.name || "—";
  const email = profile?.email || "—";
  const phone = profile?.phone || "—";

  return (
    <div
      id={printId}
      className="print-card mx-auto w-full max-w-[420px] overflow-hidden rounded-2xl border-2 border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 shadow-2xl shadow-amber-900/20 print:shadow-none"
      style={{ aspectRatio: "1.586 / 1" }}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-amber-500/40 bg-slate-900/80 px-4 py-2.5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-400">
              Student identity
            </p>
            <p className="font-display text-sm font-bold tracking-tight text-white">
              {branchName || "Institute"}
            </p>
          </div>
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-center">
            <p className="text-[9px] uppercase text-amber-200/80">Valid thru</p>
            <p className="text-xs font-mono font-semibold text-amber-100">
              {card.validUntil
                ? new Date(card.validUntil).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : "—"}
            </p>
          </div>
        </header>

        <div className="grid flex-1 grid-cols-[100px_1fr] gap-3 p-4">
          <div className="flex flex-col items-center gap-2">
            <div className="h-[100px] w-full overflow-hidden rounded-xl border-2 border-slate-600 bg-slate-800">
              {card.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={card.photoUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[10px] text-slate-500">
                  Photo
                </div>
              )}
            </div>
            <p className="w-full text-center font-mono text-[10px] leading-tight text-amber-200/90">
              {card.cardNumber}
            </p>
          </div>

          <div className="min-w-0 space-y-1.5 text-xs">
            <Field label="Full name" value={name} highlight />
            {card.programLabel ? (
              <Field label="Program" value={card.programLabel} />
            ) : null}
            <Field label="Email" value={email} small />
            <Field label="Phone" value={phone} small />
            {card.dateOfBirth ? (
              <Field label="Date of birth" value={card.dateOfBirth} />
            ) : null}
            {card.bloodGroup ? <Field label="Blood group" value={card.bloodGroup} /> : null}
            {card.address ? (
              <Field label="Address" value={card.address} small multiline />
            ) : null}
            {card.emergencyContact ? (
              <Field label="Emergency" value={card.emergencyContact} small />
            ) : null}
          </div>
        </div>

        <footer className="border-t border-slate-700/80 bg-slate-900/60 px-4 py-2">
          <p className="text-[9px] leading-relaxed text-slate-500">
            This card is property of the institute. If found, please return to the administration
            office. Misuse may lead to disciplinary action.
          </p>
        </footer>
      </div>
    </div>
  );
}

function Field({ label, value, highlight, mono, small, multiline }) {
  return (
    <div>
      <p
        className={`text-[9px] font-semibold uppercase tracking-wide text-slate-500 ${small ? "text-[8px]" : ""}`}
      >
        {label}
      </p>
      <p
        className={`truncate text-slate-100 ${highlight ? "font-display text-base font-semibold" : ""} ${mono ? "font-mono text-[11px]" : ""} ${small ? "text-[11px]" : "text-sm"} ${multiline ? "whitespace-pre-wrap break-words" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
