import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { branchFilter } from "@/lib/branchScope";
import Payment from "@/models/Payment";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["admin", "branch"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();

  const filter =
    auth.session.role === "admin"
      ? {}
      : { branchId: new mongoose.Types.ObjectId(auth.session.branchId) };

  const payments = await Payment.find(filter)
    .sort({ createdAt: -1 })
    .populate("userId", "name email")
    .populate("courseId", "title")
    .limit(200)
    .lean();

  return NextResponse.json({
    payments: payments.map((p) => ({
      id: String(p._id),
      status: p.status,
      amount: p.amount,
      currency: p.currency,
      createdAt: p.createdAt,
      user: p.userId,
      course: p.courseId,
    })),
  });
}
