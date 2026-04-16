import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Branch from "@/models/Branch";
import User from "@/models/User";

export async function GET(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const branches = await Branch.find()
    .sort({ createdAt: -1 })
    .populate("ownerId", "name email")
    .lean();
  return NextResponse.json({ branches });
}

export async function PATCH(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const body = await req.json();
  const { branchId, approved } = body;
  if (!branchId) {
    return NextResponse.json({ error: "branchId required" }, { status: 400 });
  }
  const update = {};
  if (typeof approved === "boolean") update.approved = approved;
  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }
  const branch = await Branch.findByIdAndUpdate(branchId, update, {
    new: true,
  }).lean();
  if (!branch) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  revalidateTag("branches");
  return NextResponse.json({ branch });
}
