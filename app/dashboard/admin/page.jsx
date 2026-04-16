import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getCachedAdminAnalytics } from "@/lib/adminAnalyticsData";
import { GlassCard } from "@/components/ui/GlassCard";
import { AdminAnalyticsClient } from "./AdminAnalyticsClient";

export default async function AdminAnalyticsPage() {
  const s = await getSession();
  if (!s) redirect("/auth/login?next=/dashboard/admin");
  if (s.role !== "admin") redirect("/dashboard");

  let data;
  try {
    data = await getCachedAdminAnalytics();
  } catch {
    return (
      <GlassCard elevated className="border-red-500/25">
        <p className="text-sm font-medium text-red-600 dark:text-red-400">
          Analytics could not be loaded. Please refresh the page.
        </p>
      </GlassCard>
    );
  }

  return <AdminAnalyticsClient data={data} />;
}
