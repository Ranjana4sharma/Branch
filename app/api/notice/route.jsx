import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Notice from "@/models/Notice";

const noticeListSelect = "title body branchId global createdAt updatedAt";

export async function GET(req) {
  const auth = await requireAuth(req);
  await connectDB();

  if (!auth.error && auth.session.role === "student" && auth.session.branchId) {
    const bid = new mongoose.Types.ObjectId(auth.session.branchId);
    const items = await Notice.find({
      $or: [{ global: true }, { branchId: bid }],
    })
      .select(noticeListSelect)
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return NextResponse.json({ notices: items });
  }

  if (!auth.error && ["branch", "admin"].includes(auth.session.role)) {
    const filter =
      auth.session.role === "admin"
        ? {}
        : { branchId: new mongoose.Types.ObjectId(auth.session.branchId) };
    const items = await Notice.find(filter)
      .select(noticeListSelect)
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ notices: items });
  }

  const publicItems = await Notice.find({ global: true })
    .select(noticeListSelect)
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  return NextResponse.json({ notices: publicItems });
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
  const { title, body: text, global: isGlobal } = body;
  if (!title) {
    return NextResponse.json({ error: "title required" }, { status: 400 });
  }

  const notice = await Notice.create({
    title,
    body: text || "",
    global: auth.session.role === "admin" && Boolean(isGlobal),
    branchId:
      auth.session.role === "branch" && auth.session.branchId
        ? auth.session.branchId
        : isGlobal
          ? null
          : auth.session.branchId,
  });
  return NextResponse.json({ notice });
}
