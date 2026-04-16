import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { branchFilter } from "@/lib/branchScope";
import { parsePagination } from "@/lib/pagination";
import Course from "@/models/Course";
import Branch from "@/models/Branch";
import { getStudentCourseListPage } from "@/lib/studentCourseList";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  await connectDB();

  const { searchParams } = new URL(req.url);
  const { limit, skip } = parsePagination(searchParams, {
    defaultLimit: 40,
    maxLimit: 100,
  });

  if (auth.session.role === "student") {
    const { courses, total: t } = await getStudentCourseListPage(
      auth.session.userId,
      auth.session.branchId,
      limit,
      skip
    );
    return NextResponse.json({ courses, total: t, limit, skip });
  }

  if (auth.session.role === "branch" && !auth.session.branchId) {
    return NextResponse.json({ courses: [], total: 0, limit, skip });
  }

  const filter = branchFilter(auth.session, { active: true });
  const [courses, total] = await Promise.all([
    Course.find(filter)
      .select(
        "title description price branchId thumbnailUrl subjects active updatedAt"
      )
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Course.countDocuments(filter),
  ]);
  return NextResponse.json({ courses, total, limit, skip });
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
    title,
    description,
    price,
    subjects,
    branchId: bodyBranch,
    thumbnailUrl,
  } = body;

  let targetBranchId = auth.session.branchId;
  if (auth.session.role === "admin" && bodyBranch) {
    targetBranchId = bodyBranch;
  }
  if (!title || price == null || !targetBranchId) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (auth.session.role === "branch") {
    const approved = await Branch.findOne({
      _id: targetBranchId,
      approved: true,
    })
      .select("_id")
      .lean();
    if (!approved) {
      return NextResponse.json({ error: "Branch not approved" }, { status: 403 });
    }
  }

  const course = await Course.create({
    title,
    description: description || "",
    price: Number(price),
    branchId: targetBranchId,
    subjects: Array.isArray(subjects)
      ? subjects.map((s, i) => ({ name: s.name || String(s), order: i }))
      : [],
    thumbnailUrl: thumbnailUrl || "",
  });

  return NextResponse.json({ course });
}
