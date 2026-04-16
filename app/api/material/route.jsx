import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canAccessBranchResource } from "@/lib/branchScope";
import { parsePagination } from "@/lib/pagination";
import Material from "@/models/Material";
import Course from "@/models/Course";
import { userHasPaidCourse } from "@/lib/courseAccess";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  await connectDB();
  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");
  if (!courseId || !mongoose.isValidObjectId(courseId)) {
    return NextResponse.json({ error: "courseId required" }, { status: 400 });
  }

  const { limit, skip } = parsePagination(searchParams, {
    defaultLimit: 40,
    maxLimit: 100,
  });

  const course = await Course.findById(courseId)
    .select("branchId")
    .lean();
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  if (auth.session.role === "student") {
    if (String(course.branchId) !== String(auth.session.branchId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const unlocked = await userHasPaidCourse(auth.session.userId, courseId);
    if (!unlocked) {
      return NextResponse.json({ materials: [], locked: true, total: 0 });
    }
  } else if (!canAccessBranchResource(auth.session, course.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const q = { courseId: new mongoose.Types.ObjectId(courseId) };
  const [materials, total] = await Promise.all([
    Material.find(q)
      .select("title type courseId branchId subjectName url createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Material.countDocuments(q),
  ]);
  return NextResponse.json({ materials, locked: false, total, limit, skip });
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
  const { title, type, courseId, url, subjectName } = body;
  if (!title || !type || !courseId || !url) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const course = await Course.findById(courseId)
    .select("branchId")
    .lean();
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }
  if (!canAccessBranchResource(auth.session, course.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const material = await Material.create({
    title,
    type,
    courseId,
    branchId: course.branchId,
    subjectName: subjectName || "",
    url,
  });
  return NextResponse.json({ material });
}
