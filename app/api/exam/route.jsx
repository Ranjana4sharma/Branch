import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { branchFilter, canAccessBranchResource } from "@/lib/branchScope";
import Exam from "@/models/Exam";
import Course from "@/models/Course";
import { getPaidCourseIds } from "@/lib/courseAccess";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  await connectDB();
  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");
  const subjectName = searchParams.get("subjectName");

  if (auth.session.role === "student") {
    const paidIds = await getPaidCourseIds(auth.session.userId);
    if (paidIds.length === 0) {
      return NextResponse.json({ exams: [] });
    }
    let filter;
    if (courseId) {
      if (!paidIds.includes(courseId)) {
        return NextResponse.json({ exams: [] });
      }
      filter = { courseId: new mongoose.Types.ObjectId(courseId) };
    } else {
      filter = {
        courseId: {
          $in: paidIds.map((id) => new mongoose.Types.ObjectId(id)),
        },
      };
    }
    if (subjectName != null && String(subjectName).trim() !== "") {
      filter.subjectName = new RegExp(
        `^${String(subjectName).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        "i"
      );
    }
    const exams = await Exam.find(filter)
      .select("title courseId durationMinutes createdAt subjectName subjectOrder")
      .populate("courseId", "title")
      .sort({ subjectOrder: 1, createdAt: -1 })
      .lean();
    return NextResponse.json({ exams });
  }

  if (courseId && mongoose.isValidObjectId(courseId)) {
    const course = await Course.findById(courseId).lean();
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    if (!canAccessBranchResource(auth.session, course.branchId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    let q = { courseId: new mongoose.Types.ObjectId(courseId) };
    if (subjectName != null && String(subjectName).trim() !== "") {
      q.subjectName = new RegExp(
        `^${String(subjectName).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        "i"
      );
    }
    const exams = await Exam.find(q).sort({ subjectOrder: 1, createdAt: -1 }).lean();
    return NextResponse.json({ exams });
  }

  if (auth.session.role === "branch" && !auth.session.branchId) {
    return NextResponse.json({ exams: [] });
  }
  const filter = branchFilter(auth.session, {});
  let f = { ...filter };
  if (subjectName != null && String(subjectName).trim() !== "") {
    f.subjectName = new RegExp(
      `^${String(subjectName).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i"
    );
  }
  const exams = await Exam.find(f).sort({ subjectOrder: 1, updatedAt: -1 }).lean();
  return NextResponse.json({ exams });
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
  const { title, courseId, questions, durationMinutes, subjectName: rawSubject } =
    body;
  if (!title || !courseId || !Array.isArray(questions)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const course = await Course.findById(courseId);
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }
  if (!canAccessBranchResource(auth.session, course.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let subjectName = String(rawSubject || "").trim();
  let subjectOrder = 0;
  const subs = Array.isArray(course.subjects) ? course.subjects : [];
  if (subs.length > 0) {
    if (!subjectName) {
      return NextResponse.json(
        { error: "Select a subject for this course" },
        { status: 400 }
      );
    }
    const match = subs.find(
      (s) => (s.name || "").trim().toLowerCase() === subjectName.toLowerCase()
    );
    if (!match) {
      return NextResponse.json(
        { error: "Subject must match a subject defined on the course" },
        { status: 400 }
      );
    }
    subjectName = (match.name || "").trim();
    subjectOrder = Number(match.order) || 0;
  }

  const cleaned = questions
    .map((q) => {
      const opts = (q.options || []).map((o) => String(o || "").trim()).filter(Boolean);
      return {
        prompt: String(q.prompt || "").trim(),
        options: opts,
        answerIndex: Math.min(
          Math.max(0, Number(q.answerIndex) || 0),
          Math.max(0, opts.length - 1)
        ),
        marks: Math.max(1, Number(q.marks) || 1),
      };
    })
    .filter((q) => q.prompt && q.options.length >= 2);

  if (cleaned.length === 0) {
    return NextResponse.json(
      { error: "Add at least one question with 2+ options" },
      { status: 400 }
    );
  }

  const exam = await Exam.create({
    title,
    subjectName,
    subjectOrder,
    courseId,
    branchId: course.branchId,
    durationMinutes: durationMinutes || 30,
    questions: cleaned,
  });
  return NextResponse.json({ exam });
}
