import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canAccessBranchResource } from "@/lib/branchScope";
import Certificate from "@/models/Certificate";

export async function PATCH(req, { params }) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  await connectDB();
  const cert = await Certificate.findById(id);
  if (!cert) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!canAccessBranchResource(auth.session, cert.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const { documentUrl } = body;
  if (documentUrl != null) {
    cert.documentUrl = String(documentUrl).trim();
  }
  await cert.save();
  return NextResponse.json({ certificate: cert });
}
