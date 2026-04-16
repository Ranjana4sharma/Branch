import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Course from "@/models/Course";
import Payment from "@/models/Payment";

export async function getStudentCourseListPage(userId, branchId, limit, skip) {
  await connectDB();
  if (!branchId) {
    return { courses: [], total: 0, limit, skip };
  }

  const branchOid = new mongoose.Types.ObjectId(branchId);
  const baseFilter = { branchId: branchOid, active: true };

  const [courses, total, paid] = await Promise.all([
    Course.find(baseFilter)
      .select("title description price branchId thumbnailUrl")
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Course.countDocuments(baseFilter),
    Payment.find({
      userId,
      status: "paid",
    })
      .select("courseId")
      .lean(),
  ]);

  const paidSet = new Set(paid.map((p) => String(p.courseId)));
  const enriched = courses.map((c) => ({
    ...c,
    unlocked: paidSet.has(String(c._id)),
  }));

  return { courses: enriched, total, limit, skip };
}
