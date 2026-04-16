import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import LiveClass from "@/models/LiveClass";
import { getPaidCourseIds } from "@/lib/courseAccess";

export async function fetchStudentLiveSessionsForUser(userId, courseId = null) {
  await connectDB();
  const paidIds = await getPaidCourseIds(userId);
  if (paidIds.length === 0) return [];

  const filter = {
    active: true,
    scheduledAt: { $gte: new Date(Date.now() - 30 * 60 * 1000) },
  };
  if (courseId && paidIds.includes(courseId)) {
    filter.courseId = new mongoose.Types.ObjectId(courseId);
  } else {
    filter.courseId = {
      $in: paidIds.map((id) => new mongoose.Types.ObjectId(id)),
    };
  }

  return LiveClass.find(filter)
    .select(
      "title description courseId meetingUrl provider scheduledAt durationMinutes"
    )
    .sort({ scheduledAt: 1 })
    .limit(80)
    .lean();
}
