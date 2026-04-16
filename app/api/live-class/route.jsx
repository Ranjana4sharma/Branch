import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { branchFilter, assertBranchApproved, canAccessBranchResource } from "@/lib/branchScope";
import LiveClass from "@/models/LiveClass";
import Course from "@/models/Course";
import { fetchStudentLiveSessionsForUser } from "@/lib/studentLiveData";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  await connectDB();
  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");

  if (auth.session.role === "student") {
    const sessions = await fetchStudentLiveSessionsForUser(
      auth.session.userId,
      courseId || null
    );
    return NextResponse.json({ sessions });
  }

  if (auth.session.role === "branch") {
    if (!(await assertBranchApproved(auth.session.branchId))) {
      return NextResponse.json({ error: "Branch not approved" }, { status: 403 });
    }
    const filter = branchFilter(auth.session, { active: true });
    if (courseId && mongoose.isValidObjectId(courseId)) {
      const course = await Course.findById(courseId).lean();
      if (!course || !canAccessBranchResource(auth.session, course.branchId)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const sessions = await LiveClass.find({
        courseId: new mongoose.Types.ObjectId(courseId),
        branchId: course.branchId,
      })
        .sort({ scheduledAt: -1 })
        .limit(100)
        .lean();
      return NextResponse.json({ sessions });
    }
    const sessions = await LiveClass.find(filter)
      .sort({ scheduledAt: -1 })
      .limit(100)
      .lean();
    return NextResponse.json({ sessions });
  }

  if (auth.session.role === "admin") {
    const q = courseId && mongoose.isValidObjectId(courseId)
      ? { courseId: new mongoose.Types.ObjectId(courseId) }
      : {};
    const sessions = await LiveClass.find(q)
      .sort({ scheduledAt: -1 })
      .limit(200)
      .lean();
    return NextResponse.json({ sessions });
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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

  if (
    auth.session.role === "branch" &&
    !(await assertBranchApproved(auth.session.branchId))
  ) {
    return NextResponse.json({ error: "Branch not approved" }, { status: 403 });
  }

  const body = await req.json();
  const {
    title,
    description,
    courseId,
    meetingUrl,
    scheduledAt,
    durationMinutes,
    provider,
  } = body;

  if (!title || !courseId || !meetingUrl || !scheduledAt) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const course = await Course.findById(courseId);
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }
  if (!canAccessBranchResource(auth.session, course.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await LiveClass.create({
    title,
    description: description || "",
    courseId,
    branchId: course.branchId,
    meetingUrl,
    provider: provider || "custom",
    scheduledAt: new Date(scheduledAt),
    durationMinutes: Number(durationMinutes) || 60,
  });

  return NextResponse.json({ session });
}
