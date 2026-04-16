import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Staff from "@/models/Staff";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "branch" || !auth.session.branchId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const staff = await Staff.find({
    branchId: new mongoose.Types.ObjectId(auth.session.branchId),
  })
    .sort({ updatedAt: -1 })
    .lean();
  return NextResponse.json({ staff });
}

export async function POST(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "branch" || !auth.session.branchId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const body = await req.json();
  const { name, role, salary, attendance } = body;
  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }

  const doc = await Staff.create({
    branchId: auth.session.branchId,
    name,
    role: role || "Instructor",
    salary: Number(salary) || 0,
    attendance: Array.isArray(attendance) ? attendance : [],
  });
  return NextResponse.json({ staff: doc });
}

export async function PATCH(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "branch" || !auth.session.branchId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const body = await req.json();
  const { id, salary, attendanceDay, present } = body;
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  const doc = await Staff.findOne({
    _id: id,
    branchId: new mongoose.Types.ObjectId(auth.session.branchId),
  });
  if (!doc) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (salary != null) doc.salary = Number(salary);
  if (attendanceDay) {
    doc.attendance.push({
      date: new Date(attendanceDay),
      present: present !== false,
    });
  }
  await doc.save();
  return NextResponse.json({ staff: doc });
}
