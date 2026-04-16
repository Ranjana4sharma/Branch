"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { AdminStatsGrid } from "@/components/admin/AdminStatsGrid";

const AdminRevenueChart = dynamic(
  () => import("@/components/admin/AdminRevenueChart"),
  {
    ssr: false,
    loading: () => (
      <div className="h-80 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]/50" />
    ),
  }
);

export function AdminAnalyticsClient({ data }) {
  const statsPayload = useMemo(
    () => ({
      revenue: data.revenue,
      courses: data.courses,
      students: data.students,
      branches: data.branches,
    }),
    [data.revenue, data.courses, data.students, data.branches]
  );

  return (
    <div className="space-y-8">
      <AdminStatsGrid data={statsPayload} />
      <AdminRevenueChart monthly={data.monthly} />
    </div>
  );
}
