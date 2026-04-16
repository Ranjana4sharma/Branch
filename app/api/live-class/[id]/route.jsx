import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canAccessBranchResource } from "@/lib/branchScope";
import LiveClass from "@/models/LiveClass";

export async function PATCH(req, { params }) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const doc = await LiveClass.findById(id);
  if (!doc) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!canAccessBranchResource(auth.session, doc.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const fields = [
    "title",
    "description",
    "meetingUrl",
    "scheduledAt",
    "durationMinutes",
    "active",
    "provider",
  ];
  for (const k of fields) {
    if (body[k] !== undefined) {
      if (k === "scheduledAt") doc[k] = new Date(body[k]);
      else doc[k] = body[k];
    }
  }
  await doc.save();
  return NextResponse.json({ session: doc });
}

export async function DELETE(req, { params }) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const { id } = await params;
  const doc = await LiveClass.findById(id);
  if (!doc) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!canAccessBranchResource(auth.session, doc.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await doc.deleteOne();
  return NextResponse.json({ ok: true });
}
