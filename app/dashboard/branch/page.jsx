import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { fetchBranchAnalyticsForBranch } from "@/lib/branchAnalyticsData";
import { GlassCard } from "@/components/ui/GlassCard";

export default async function BranchOverviewPage() {
  const s = await getSession();
  if (!s) redirect("/auth/login?next=/dashboard/branch");
  if (s.role !== "branch" || !s.branchId) redirect("/dashboard");

  let data;
  try {
    data = await fetchBranchAnalyticsForBranch(s.branchId);
  } catch {
    return (
      <GlassCard elevated className="border-red-500/25">
        <p className="text-sm font-medium text-red-600 dark:text-red-400">
          Branch metrics could not be loaded. Try again in a moment.
        </p>
      </GlassCard>
    );
  }

  const stats = [
    ["Revenue (₹)", data.revenue],
    ["Courses", data.courses],
    ["Students", data.students],
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map(([label, value]) => (
        <GlassCard key={label}>
          <p className="text-xs font-semibold uppercase text-indigo-500">
            {label}
          </p>
          <p className="font-display mt-2 text-3xl font-bold">{value}</p>
        </GlassCard>
      ))}
    </div>
  );
}
