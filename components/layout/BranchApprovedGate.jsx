"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

export function BranchApprovedGate({ children }) {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-500">Loading…</p>
      </div>
    );
  }

  if (user?.role === "branch" && user?.branchApproved === false) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <GlassCard className="max-w-md text-center" elevated>
          <h1 className="font-display text-xl font-semibold">
            Awaiting admin approval
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Your branch registration is pending. An administrator will review and
            approve your institute shortly.
          </p>
          <Button type="button" variant="ghost" className="mt-6" onClick={logout}>
            Log out
          </Button>
        </GlassCard>
      </div>
    );
  }

  return children;
}
