import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getCachedAdminAnalytics } from "@/lib/adminAnalyticsData";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const payload = await getCachedAdminAnalytics();

  return NextResponse.json({
    revenue: payload.revenue,
    courses: payload.courses,
    students: payload.students,
    branches: payload.branches,
    pendingBranches: payload.pendingBranches,
    monthly: payload.monthly,
  });
}
