import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { branchNav } from "@/lib/dashboardNav";
import { BranchApprovedGate } from "@/components/layout/BranchApprovedGate";

export default async function BranchLayout({ children }) {
  const s = await getSession();
  if (!s) redirect("/auth/login?next=/dashboard/branch");
  if (s.role !== "branch") redirect("/dashboard");
  return (
    <BranchApprovedGate>
      <DashboardShell title="Branch console" nav={branchNav} badge="Branch">
        {children}
      </DashboardShell>
    </BranchApprovedGate>
  );
}
