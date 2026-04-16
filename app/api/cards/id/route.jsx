import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canAccessBranchResource } from "@/lib/branchScope";
import IdCard from "@/models/IdCard";
import User from "@/models/User";
import Branch from "@/models/Branch";

async function enrichProfile(userId) {
  const user = await User.findById(userId)
    .select("name email phone branchId role")
    .lean();
  if (!user || user.role !== "student") {
    return { user: null, branchName: "" };
  }
  const branch = user.branchId
    ? await Branch.findById(user.branchId).select("name").lean()
    : null;
  return {
    user,
    branchName: branch?.name || "",
  };
}

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  await connectDB();

  if (auth.session.role === "student") {
    const card = await IdCard.findOne({ userId: auth.session.userId }).lean();
    const { user, branchName } = await enrichProfile(auth.session.userId);
    return NextResponse.json({ card, profile: user, branchName });
  }

  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }
  const student = await User.findById(userId).lean();
  if (!student || !canAccessBranchResource(auth.session, student.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const card = await IdCard.findOne({ userId }).lean();
  const { user, branchName } = await enrichProfile(userId);
  return NextResponse.json({ card, profile: user, branchName });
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
    userId,
    photoUrl,
    validUntil,
    programLabel,
    bloodGroup,
    dateOfBirth,
    address,
    emergencyContact,
  } = body;
  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }

  const student = await User.findById(userId).lean();
  if (!student || student.role !== "student") {
    return NextResponse.json({ error: "Invalid student" }, { status: 400 });
  }
  if (!canAccessBranchResource(auth.session, student.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const cardNumber = `ID-${String(student.branchId).slice(-4)}-${String(userId).slice(-6)}`;
  const card = await IdCard.findOneAndUpdate(
    { userId },
    {
      userId,
      branchId: student.branchId,
      cardNumber,
      photoUrl: photoUrl || "",
      validUntil: validUntil ? new Date(validUntil) : null,
      programLabel: programLabel != null ? String(programLabel).trim() : "",
      bloodGroup: bloodGroup != null ? String(bloodGroup).trim() : "",
      dateOfBirth: dateOfBirth != null ? String(dateOfBirth).trim() : "",
      address: address != null ? String(address).trim() : "",
      emergencyContact:
        emergencyContact != null ? String(emergencyContact).trim() : "",
    },
    { upsert: true, new: true }
  );
  return NextResponse.json({ card });
}
