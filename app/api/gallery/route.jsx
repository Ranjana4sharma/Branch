import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import GalleryItem from "@/models/GalleryItem";

const GALLERY_FIELDS =
  "title type url featured branchId createdAt updatedAt";

export async function GET(req) {
  const auth = await requireAuth(req);
  await connectDB();
  const { searchParams } = new URL(req.url);
  const branchOnly = searchParams.get("branchId");

  if (
    !auth.error &&
    auth.session.role === "student" &&
    auth.session.branchId
  ) {
    const items = await GalleryItem.find({
      $or: [
        { branchId: new mongoose.Types.ObjectId(auth.session.branchId) },
        { branchId: null },
      ],
    })
      .select(GALLERY_FIELDS)
      .sort({ featured: -1, createdAt: -1 })
      .limit(100)
      .lean();
    return NextResponse.json({ items });
  }

  if (branchOnly && mongoose.isValidObjectId(branchOnly)) {
    const items = await GalleryItem.find({
      $or: [
        { branchId: new mongoose.Types.ObjectId(branchOnly) },
        { branchId: null },
      ],
    })
      .select(GALLERY_FIELDS)
      .sort({ featured: -1, createdAt: -1 })
      .limit(120)
      .lean();
    return NextResponse.json({ items });
  }

  const items = await GalleryItem.find()
    .select(GALLERY_FIELDS)
    .sort({ featured: -1, createdAt: -1 })
    .limit(120)
    .lean();
  return NextResponse.json({ items });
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
  const { title, type, url, featured, branchId: bodyBranchId } = body;
  if (!type || !url || !["photo", "video"].includes(type)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const item = await GalleryItem.create({
    title: title || "",
    type,
    url,
    featured: Boolean(featured),
    branchId:
      auth.session.role === "branch"
        ? auth.session.branchId
        : bodyBranchId || null,
  });
  return NextResponse.json({ item });
}
