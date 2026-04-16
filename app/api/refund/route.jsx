import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canAccessBranchResource } from "@/lib/branchScope";
import RefundRequest from "@/models/RefundRequest";
import Payment from "@/models/Payment";
import Course from "@/models/Course";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  await connectDB();

  if (auth.session.role === "student") {
    const rows = await RefundRequest.find({ userId: auth.session.userId })
      .populate("courseId", "title")
      .lean();
    return NextResponse.json({ requests: rows });
  }

  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const filter =
    auth.session.role === "admin"
      ? {}
      : { branchId: new mongoose.Types.ObjectId(auth.session.branchId) };
  const rows = await RefundRequest.find(filter)
    .populate("userId", "name email")
    .populate("courseId", "title")
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json({ requests: rows });
}

export async function POST(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "student") {
    return NextResponse.json({ error: "Students only" }, { status: 403 });
  }
  await connectDB();
  const body = await req.json();
  const { courseId, reason } = body;
  if (!courseId) {
    return NextResponse.json({ error: "courseId required" }, { status: 400 });
  }

  const payment = await Payment.findOne({
    userId: auth.session.userId,
    courseId,
    status: "paid",
  });
  if (!payment) {
    return NextResponse.json({ error: "No paid enrollment" }, { status: 400 });
  }

  const course = await Course.findById(courseId).lean();
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const existing = await RefundRequest.findOne({
    userId: auth.session.userId,
    courseId,
    status: "pending",
  });
  if (existing) {
    return NextResponse.json({ request: existing });
  }

  const request = await RefundRequest.create({
    userId: auth.session.userId,
    courseId,
    paymentId: payment._id,
    branchId: course.branchId,
    reason: reason || "",
    amount: payment.amount,
  });
  return NextResponse.json({ request });
}

export async function PATCH(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const body = await req.json();
  const { requestId, status } = body;
  if (!requestId || !["approved", "rejected"].includes(status)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const row = await RefundRequest.findById(requestId);
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!canAccessBranchResource(auth.session, row.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  row.status = status;
  await row.save();

  if (status === "approved") {
    await Payment.findOneAndUpdate(
      { _id: row.paymentId },
      { status: "refunded" }
    );
  }

  return NextResponse.json({ request: row });
}
