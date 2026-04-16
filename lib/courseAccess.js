import Payment from "@/models/Payment";

export async function userHasPaidCourse(userId, courseId) {
  const p = await Payment.findOne({
    userId,
    courseId,
    status: "paid",
  }).lean();
  return Boolean(p);
}

export async function getPaidCourseIds(userId) {
  const rows = await Payment.find({ userId, status: "paid" })
    .select("courseId")
    .lean();
  return rows.map((r) => String(r.courseId));
}
