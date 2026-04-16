import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canAccessBranchResource } from "@/lib/branchScope";
import Certificate from "@/models/Certificate";
import User from "@/models/User";
import Course from "@/models/Course";
import { issueCertificateId } from "@/lib/cryptoCert";

export async function POST(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const { userId, courseId, examPassed, documentUrl } = await req.json();
  if (!userId || !courseId) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const [student, course] = await Promise.all([
    User.findById(userId).select("name role branchId").lean(),
    Course.findById(courseId).select("title branchId").lean(),
  ]);
  if (!student || student.role !== "student" || !course) {
    return NextResponse.json({ error: "Invalid student or course" }, { status: 400 });
  }
  if (!canAccessBranchResource(auth.session, course.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (String(student.branchId) !== String(course.branchId)) {
    return NextResponse.json({ error: "Student not in branch" }, { status: 400 });
  }

  const certId = issueCertificateId(userId, courseId);
  const existing = await Certificate.findOne({ userId, courseId }).lean();
  if (existing) {
    if (documentUrl != null && String(documentUrl).trim()) {
      const updated = await Certificate.findByIdAndUpdate(
        existing._id,
        { documentUrl: String(documentUrl).trim() },
        { new: true }
      ).lean();
      return NextResponse.json({ certificate: updated });
    }
    return NextResponse.json({ certificate: existing });
  }

  const certificate = await Certificate.create({
    userId,
    courseId,
    branchId: course.branchId,
    certificateId: certId,
    studentName: student.name,
    courseTitle: course.title,
    examPassed: Boolean(examPassed),
    documentUrl: documentUrl != null ? String(documentUrl).trim() : "",
  });
  return NextResponse.json({ certificate });
}
