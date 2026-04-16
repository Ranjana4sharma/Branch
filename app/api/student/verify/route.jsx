import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { canAccessBranchResource } from "@/lib/branchScope";
import User from "@/models/User";

export async function PATCH(req) {
  const auth = await requireAuth(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!["branch", "admin"].includes(auth.session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await connectDB();
  const body = await req.json();
  const { userId, verifiedOnline } = body;
  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }
  if (typeof verifiedOnline !== "boolean") {
    return NextResponse.json(
      { error: "verifiedOnline (boolean) required" },
      { status: 400 }
    );
  }

  const student = await User.findById(userId);
  if (!student || student.role !== "student") {
    return NextResponse.json({ error: "Not a student" }, { status: 404 });
  }
  if (!canAccessBranchResource(auth.session, student.branchId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  student.verifiedOnline = verifiedOnline;
  await student.save();
  return NextResponse.json({
    user: {
      id: String(student._id),
      verifiedOnline: student.verifiedOnline,
    },
  });
}
