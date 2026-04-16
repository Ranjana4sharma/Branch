import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canAccessBranchResource } from "@/lib/branchScope";
import Exam from "@/models/Exam";
import { userHasPaidCourse } from "@/lib/courseAccess";

export async function GET(req, { params }) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  await connectDB();
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const exam = await Exam.findById(id).lean();
  if (!exam) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (auth.session.role === "student") {
    const paid = await userHasPaidCourse(
      auth.session.userId,
      String(exam.courseId)
    );
    if (!paid) {
      return NextResponse.json({ error: "Locked" }, { status: 403 });
    }
    const stripped = {
      _id: exam._id,
      title: exam.title,
      subjectName: exam.subjectName,
      courseId: exam.courseId,
      durationMinutes: exam.durationMinutes,
      questions: exam.questions.map((q) => ({
        prompt: q.prompt,
        options: q.options,
        marks: q.marks,
      })),
    };
    return NextResponse.json({ exam: stripped });
  }

  if (!canAccessBranchResource(auth.session, exam.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json({ exam });
}

export async function DELETE(req, { params }) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const { id } = await params;
  const exam = await Exam.findById(id);
  if (!exam) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!canAccessBranchResource(auth.session, exam.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await exam.deleteOne();
  return NextResponse.json({ ok: true });
}
