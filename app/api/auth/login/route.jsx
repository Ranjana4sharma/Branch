import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Branch from "@/models/Branch";
import { signToken, setAuthCookie, jwtSessionPayload } from "@/lib/auth";

export async function POST(req) {
  try {
    await connectDB();
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    if (user.role === "branch" && user.branchId) {
      const b = await Branch.findById(user.branchId).lean();
      if (!b?.approved) {
        const token = signToken(
          jwtSessionPayload(user, { branchApproved: false })
        );
        await setAuthCookie(token);
        return NextResponse.json({
          user: {
            id: String(user._id),
            name: user.name,
            email: user.email,
            role: user.role,
            branchId: String(user.branchId),
            branchApproved: false,
          },
          warning: "Branch pending admin approval",
        });
      }
    }

    const token = signToken(jwtSessionPayload(user, { branchApproved: true }));
    await setAuthCookie(token);

    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        branchId: user.branchId ? String(user.branchId) : null,
        branchApproved: true,
      },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
