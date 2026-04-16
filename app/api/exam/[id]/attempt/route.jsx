import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Exam from "@/models/Exam";
import ExamAttempt from "@/models/ExamAttempt";
import { userHasPaidCourse } from "@/lib/courseAccess";

export async function POST(req, { params }) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "student") {
    return NextResponse.json({ error: "Students only" }, { status: 403 });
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

  const paid = await userHasPaidCourse(
    auth.session.userId,
    String(exam.courseId)
  );
  if (!paid) {
    return NextResponse.json({ error: "Course locked" }, { status: 403 });
  }

  const body = await req.json();
  const { answers } = body;
  if (!Array.isArray(answers)) {
    return NextResponse.json({ error: "answers required" }, { status: 400 });
  }

  let score = 0;
  let maxScore = 0;
  exam.questions.forEach((q, i) => {
    maxScore += q.marks || 1;
    if (Number(answers[i]) === q.answerIndex) {
      score += q.marks || 1;
    }
  });

  const attempt = await ExamAttempt.create({
    userId: auth.session.userId,
    examId: exam._id,
    courseId: exam.courseId,
    answers,
    score,
    maxScore,
  });

  return NextResponse.json({
    attempt: {
      id: String(attempt._id),
      score,
      maxScore,
      passed: score >= maxScore * 0.5,
    },
  });
}
