import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Payment from "@/models/Payment";
import Course from "@/models/Course";
import User from "@/models/User";

export async function fetchBranchAnalyticsForBranch(branchId) {
  if (!branchId || !mongoose.isValidObjectId(branchId)) {
    return {
      revenue: 0,
      courses: 0,
      students: 0,
    };
  }
  await connectDB();
  const bid = new mongoose.Types.ObjectId(branchId);

  const [revenueAgg, courseCount, studentCount] = await Promise.all([
    Payment.aggregate([
      { $match: { branchId: bid, status: "paid" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Course.countDocuments({ branchId: bid }),
    User.countDocuments({ branchId: bid, role: "student" }),
  ]);

  return {
    revenue: revenueAgg[0]?.total || 0,
    courses: courseCount,
    students: studentCount,
  };
}
