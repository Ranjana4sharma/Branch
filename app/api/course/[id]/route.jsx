import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canAccessBranchResource } from "@/lib/branchScope";
import Course from "@/models/Course";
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

  const course = await Course.findById(id).lean();
  if (!course) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (auth.session.role === "student") {
    if (String(course.branchId) !== String(auth.session.branchId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const unlocked = await userHasPaidCourse(auth.session.userId, id);
    return NextResponse.json({
      course: { ...course, unlocked },
    });
  }

  if (!canAccessBranchResource(auth.session, course.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ course });
}

export async function PATCH(req, { params }) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const { id } = await params;
  const course = await Course.findById(id);
  if (!course) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!canAccessBranchResource(auth.session, course.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { title, description, price, subjects, thumbnailUrl, active } = body;
  if (title != null) course.title = title;
  if (description != null) course.description = description;
  if (price != null) course.price = Number(price);
  if (thumbnailUrl != null) course.thumbnailUrl = thumbnailUrl;
  if (typeof active === "boolean") course.active = active;
  if (Array.isArray(subjects)) {
    course.subjects = subjects.map((s, i) => ({
      name: s.name || String(s),
      order: i,
    }));
  }
  await course.save();
  return NextResponse.json({ course });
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
  const course = await Course.findById(id);
  if (!course) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!canAccessBranchResource(auth.session, course.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await course.deleteOne();
  return NextResponse.json({ ok: true });
}
