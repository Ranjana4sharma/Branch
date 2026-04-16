"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";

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
    import("@/components/cards/ProfessionalAdmitCard").then((m) => ({
      default: m.ProfessionalAdmitCard,
    })),
  {
    loading: () => (
      <Skeleton className="h-72 w-full max-w-md rounded-2xl" aria-busy />
    ),
    ssr: false,
  }
);

const PrintSplitButton = dynamic(
  () =>
    import("@/components/cards/PrintSplitButton").then((m) => m.PrintSplitButton),
  { ssr: false }
);

function CardsLoading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading cards">
      <Skeleton className="h-24 w-full rounded-2xl" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}

export default function StudentCardsPage() {
  const [idCard, setIdCard] = useState(null);
  const [idProfile, setIdProfile] = useState(null);
  const [idBranch, setIdBranch] = useState("");
  const [admits, setAdmits] = useState([]);
  const [admitProfile, setAdmitProfile] = useState(null);
  const [admitBranch, setAdmitBranch] = useState("");
  const [bootLoading, setBootLoading] = useState(true);

  useEffect(() => {
    const ac = new AbortController();
    setBootLoading(true);
    (async () => {
      try {
        const [idRes, admitRes] = await Promise.all([
          fetch("/api/cards/id", { credentials: "include", signal: ac.signal }),
          fetch("/api/cards/admit", { credentials: "include", signal: ac.signal }),
        ]);
        if (ac.signal.aborted) return;
        const [idData, admitData] = await Promise.all([
          idRes.json(),
          admitRes.json(),
        ]);
        if (ac.signal.aborted) return;
        setIdCard(idData.card);
        setIdProfile(idData.profile);
        setIdBranch(idData.branchName || "");
        setAdmits(admitData.cards || []);
        setAdmitProfile(admitData.profile);
        setAdmitBranch(admitData.branchName || "");
      } catch (e) {
        if (e?.name === "AbortError") return;
      } finally {
        if (!ac.signal.aborted) setBootLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  if (bootLoading) {
    return <CardsLoading />;
  }

  return (
    <div className="space-y-10">
      <GlassCard className="no-print">
        <h3 className="font-display text-lg font-semibold">ID card</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Your branch issues this card. Use print to save a PDF copy.
        </p>
      </GlassCard>

      {idCard ? (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center gap-3 no-print">
            <PrintSplitButton />
          </div>
          <ProfessionalIdCard
            card={idCard}
            profile={idProfile}
            branchName={idBranch}
            printId="student-id-card"
          />
        </section>
      ) : (
        <p className="text-sm text-slate-500 no-print">
          Your branch has not generated an ID card yet.
        </p>
      )}

      <GlassCard className="no-print">
        <h3 className="font-display text-lg font-semibold">Admit cards</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Hall tickets for scheduled examinations.
        </p>
      </GlassCard>

      {admits.length === 0 && (
        <p className="text-sm text-slate-500 no-print">None issued yet.</p>
      )}

      <div className="space-y-10">
        {admits.map((a, i) => (
          <section key={a._id} className="space-y-3">
            <div className="flex flex-wrap items-center gap-3 no-print">
              <PrintSplitButton />
            </div>
            <ProfessionalAdmitCard
              admit={a}
              profile={admitProfile}
              branchName={admitBranch}
              printId={i === 0 ? "student-admit-card" : `admit-${a._id}`}
            />
          </section>
        ))}
      </div>
    </div>
  );
}
