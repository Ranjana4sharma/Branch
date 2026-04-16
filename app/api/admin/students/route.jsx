import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { parsePagination } from "@/lib/pagination";
import { escapeRegex } from "@/lib/escapeRegex";
import User from "@/models/User";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["admin", "branch"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();

  const { searchParams } = new URL(req.url);
  const { limit, skip } = parsePagination(searchParams, {
    defaultLimit: 25,
    maxLimit: 100,
  });
  const q = searchParams.get("q")?.trim();

  const filter = { role: "student" };
  if (auth.session.role === "branch" && auth.session.branchId) {
    filter.branchId = new mongoose.Types.ObjectId(auth.session.branchId);
  }

  if (q) {
    const safe = escapeRegex(q);
    const re = new RegExp(safe, "i");
    filter.$or = [{ name: re }, { email: re }];
  }

  const [students, total] = await Promise.all([
    User.find(filter)
      .select("name email branchId phone verifiedOnline createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return NextResponse.json({ students, total, limit, skip });
}
