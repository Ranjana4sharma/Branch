import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Certificate from "@/models/Certificate";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  if (!code) {
    return NextResponse.json({ error: "code required" }, { status: 400 });
  }
  await connectDB();
  const cert = await Certificate.findOne({ certificateId: code })
    .populate("courseId", "title")
    .populate("branchId", "name")
    .lean();
  if (!cert) {
    return NextResponse.json({ valid: false });
  }
  return NextResponse.json({
    valid: true,
    studentName: cert.studentName,
    courseTitle: cert.courseTitle || cert.courseId?.title,
    branchName: cert.branchId?.name,
    issuedAt: cert.issuedAt,
    documentUrl: cert.documentUrl || "",
  });
}
