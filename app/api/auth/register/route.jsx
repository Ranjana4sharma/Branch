import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Branch from "@/models/Branch";
import { signToken, setAuthCookie, jwtSessionPayload } from "@/lib/auth";
import { mongoConnectionResponse } from "@/lib/mongoHttp";

export async function POST(req) {
  try {
    try {
      await connectDB();
    } catch (connErr) {
      const r = mongoConnectionResponse(connErr);
      if (r) return r;
      throw connErr;
    }
    const body = await req.json();
    const { name, email, password, role, branchName, branchId } = body;

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    if (!["student", "branch", "admin"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const hash = await bcrypt.hash(password, 10);
    let userBranchId = branchId ? branchId : null;

    if (role === "admin") {
      const adminCount = await User.countDocuments({ role: "admin" });
      if (adminCount > 0) {
        return NextResponse.json(
          { error: "Admin exists. Contact support." },
          { status: 403 }
        );
      }
    }

    if (role === "branch") {
      if (!branchName) {
        return NextResponse.json(
          { error: "Branch name required" },
          { status: 400 }
        );
      }
      const tempUser = await User.create({
        name,
        email,
        password: hash,
        role: "branch",
        branchId: null,
      });
      const branch = await Branch.create({
        name: branchName,
        ownerId: tempUser._id,
        approved: false,
      });
      tempUser.branchId = branch._id;
      await tempUser.save();
      const token = signToken(
        jwtSessionPayload(tempUser, { branchApproved: false })
      );
      await setAuthCookie(token);
      return NextResponse.json({
        user: {
          id: String(tempUser._id),
          name: tempUser.name,
          email: tempUser.email,
          role: "branch",
          branchId: String(branch._id),
          branchApproved: false,
        },
      });
    }

    if (role === "student") {
      if (!branchId) {
        return NextResponse.json(
          { error: "Select a branch to join" },
          { status: 400 }
        );
      }
      const b = await Branch.findById(branchId);
      if (!b?.approved) {
        return NextResponse.json(
          { error: "Branch not available" },
          { status: 400 }
        );
      }
      userBranchId = b._id;
    }

    const user = await User.create({
      name,
      email,
      password: hash,
      role,
      branchId: userBranchId,
    });

    const token = signToken({
      userId: String(user._id),
      role: user.role,
      branchId: user.branchId ? String(user.branchId) : null,
    });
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
    const r = mongoConnectionResponse(e);
    if (r) return r;
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
