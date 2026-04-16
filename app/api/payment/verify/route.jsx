import { NextResponse } from "next/server";
import crypto from "crypto";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Payment from "@/models/Payment";

export async function POST(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "student") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    courseId,
  } = body;

  if (
    !razorpay_order_id ||
    !razorpay_payment_id ||
    !razorpay_signature ||
    !courseId ||
    !mongoose.isValidObjectId(courseId)
  ) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
  }

  const hmac = crypto.createHmac("sha256", secret);
  hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
  const digest = hmac.digest("hex");

  if (digest !== razorpay_signature) {
    await connectDB();
    await Payment.findOneAndUpdate(
      { userId: auth.session.userId, courseId, razorpayOrderId: razorpay_order_id },
      { status: "failed" }
    );
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  await connectDB();
  const payment = await Payment.findOneAndUpdate(
    {
      userId: auth.session.userId,
      courseId,
      razorpayOrderId: razorpay_order_id,
    },
    {
      status: "paid",
      razorpayPaymentId: razorpay_payment_id,
    },
    { new: true }
  );

  if (!payment) {
    return NextResponse.json({ error: "Payment record missing" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, payment });
}
