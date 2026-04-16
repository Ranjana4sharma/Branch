import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Course from "@/models/Course";
import Payment from "@/models/Payment";
import { getRazorpay, getRazorpayKeyId } from "@/lib/razorpay";
import { devLog } from "@/lib/devLog";

export async function POST(req) {
  try {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "student") {
    return NextResponse.json({ error: "Students only" }, { status: 403 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { courseId } = body;
  if (!courseId || !mongoose.isValidObjectId(courseId)) {
    return NextResponse.json({ error: "Invalid course" }, { status: 400 });
  }

  await connectDB();
  const course = await Course.findById(courseId)
    .select("_id branchId active price title")
    .lean();
  if (!course || !course.active) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }
  if (String(course.branchId) !== String(auth.session.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const existing = await Payment.findOne({
    userId: auth.session.userId,
    courseId,
    status: "paid",
  })
    .select("_id")
    .lean();
  if (existing) {
    return NextResponse.json({ error: "Already purchased" }, { status: 400 });
  }

  const amountPaise = Math.round(Number(course.price) * 100);
  if (amountPaise < 100) {
    return NextResponse.json({ error: "Invalid price" }, { status: 400 });
  }

  let rp;
  try {
    rp = getRazorpay();
  } catch (e) {
    console.error("[payment/create-order] Razorpay config:", e?.message);
    return NextResponse.json(
      { error: e.message || "Razorpay not configured" },
      { status: 500 }
    );
  }

  // Razorpay receipt: max 40 chars, must be unique-ish
  const receipt = `lms_${Date.now()}_${String(courseId).slice(-8)}`;
  let order;
  try {
    order = await rp.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
    });
  } catch (e) {
    const msg =
      e?.error?.description ||
      e?.description ||
      e?.message ||
      "Could not create Razorpay order";
    console.error("[payment/create-order] Razorpay API:", e);
    return NextResponse.json(
      { error: "Failed to create order", details: String(msg) },
      { status: 502 }
    );
  }

  await Payment.findOneAndUpdate(
    { userId: auth.session.userId, courseId, status: "pending" },
    {
      userId: auth.session.userId,
      courseId,
      status: "pending",
      amount: course.price,
      currency: "INR",
      razorpayOrderId: order.id,
      branchId: course.branchId,
    },
    { upsert: true, new: true }
  );

  const key = getRazorpayKeyId();
  devLog("[payment/create-order] ok", order.id, "amountPaise", amountPaise);

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    key,
    courseTitle: course.title,
  });
  } catch (e) {
    console.error("[payment/create-order] unhandled:", e);
    const details =
      process.env.NODE_ENV === "development" ? String(e?.message || e) : undefined;
    return NextResponse.json(
      { error: "Failed to create order", ...(details && { details }) },
      { status: 500 }
    );
  }
}
