import { unstable_cache } from "next/cache";
import { connectDB } from "@/lib/db";
import Payment from "@/models/Payment";
import Course from "@/models/Course";
import User from "@/models/User";
import Branch from "@/models/Branch";

export async function fetchAdminAnalyticsData() {
  await connectDB();

  const [
    revenueAgg,
    courseCount,
    studentCount,
    branchCount,
    pendingBranches,
    monthly,
  ] = await Promise.all([
    Payment.aggregate([
      { $match: { status: "paid" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Course.countDocuments({ active: true }),
    User.countDocuments({ role: "student" }),
    Branch.countDocuments(),
    Branch.countDocuments({ approved: false }),
    Payment.aggregate([
      { $match: { status: "paid" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 8 },
    ]),
  ]);

  const revenue = revenueAgg[0]?.total || 0;

  return {
    revenue,
    courses: courseCount,
    students: studentCount,
    branches: branchCount,
    pendingBranches,
    monthly: monthly.map((m) => ({ month: m._id, total: m.total })),
  };
}

/** Short TTL — aggregate metrics only; safe to share across admins. */
export const getCachedAdminAnalytics = unstable_cache(
  fetchAdminAnalyticsData,
  ["admin-analytics-v2"],
  { revalidate: 25 }
);
