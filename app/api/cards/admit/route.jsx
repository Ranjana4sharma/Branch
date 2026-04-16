import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canAccessBranchResource } from "@/lib/branchScope";
import AdmitCard from "@/models/AdmitCard";
import Exam from "@/models/Exam";
import User from "@/models/User";
import Branch from "@/models/Branch";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  await connectDB();

  if (auth.session.role === "student") {
    const cards = await AdmitCard.find({ userId: auth.session.userId })
      .populate({
        path: "examId",
        select: "title durationMinutes subjectName courseId",
        populate: { path: "courseId", select: "title" },
      })
      .sort({ createdAt: -1 })
      .lean();
    const stu = await User.findById(auth.session.userId)
      .select("name email phone branchId")
      .lean();
    const br = stu?.branchId
      ? await Branch.findById(stu.branchId).select("name").lean()
      : null;
    return NextResponse.json({
      cards,
      profile: stu,
      branchName: br?.name || "",
    });
  }

  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }
  const student = await User.findById(userId).lean();
  if (!student || !canAccessBranchResource(auth.session, student.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const cards = await AdmitCard.find({ userId })
    .populate({
      path: "examId",
      select: "title durationMinutes subjectName courseId",
      populate: { path: "courseId", select: "title" },
    })
    .sort({ createdAt: -1 })
    .lean();
  const stu = await User.findById(userId)
    .select("name email phone branchId")
    .lean();
  const br = stu?.branchId
    ? await Branch.findById(stu.branchId).select("name").lean()
    : null;
  return NextResponse.json({
    cards,
    profile: stu,
    branchName: br?.name || "",
  });
}

export async function POST(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const body = await req.json();
  const {
    userId,
    examId,
    venue,
    scheduleNote,
    examDate,
    reportingTime,
    instructions,
  } = body;
  if (!userId || !examId) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const student = await User.findById(userId).lean();
  const exam = await Exam.findById(examId).lean();
  if (!student || !exam || student.role !== "student") {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }
  if (!canAccessBranchResource(auth.session, exam.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rollNumber = `RL-${String(examId).slice(-4)}-${String(userId).slice(-5)}`;
  const card = await AdmitCard.findOneAndUpdate(
    { userId, examId },
    {
      userId,
      examId,
      branchId: exam.branchId,
      rollNumber,
      venue: venue || "Online",
      scheduleNote: scheduleNote || "",
      examDate: examDate != null ? String(examDate).trim() : "",
      reportingTime: reportingTime != null ? String(reportingTime).trim() : "",
      instructions: instructions != null ? String(instructions).trim() : "",
    },
    { upsert: true, new: true }
  );
  return NextResponse.json({ card });
}
