import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { fetchBranchAnalyticsForBranch } from "@/lib/branchAnalyticsData";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "branch" || !auth.session.branchId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const data = await fetchBranchAnalyticsForBranch(auth.session.branchId);
  return NextResponse.json(data);
}
