import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Branch from "@/models/Branch";
import { getSession } from "@/lib/auth";
import { mongoConnectionResponse } from "@/lib/mongoHttp";

function userFromJwtSession(session) {
  if (
    typeof session.email !== "string" ||
    !session.email ||
    typeof session.name !== "string"
  ) {
    return null;
  }
  // Students: load from DB so verification / profile stay fresh.
  if (session.role === "student") {
    return null;
  }
  // Pending branch: need DB to pick up admin approval without forcing re-login.
  if (session.role === "branch" && session.branchApproved === false) {
    return null;
  }
  return {
    user: {
      id: String(session.userId),
      name: session.name,
      email: session.email,
      role: session.role,
      branchId: session.branchId || null,
      phone: session.phone || null,
      verifiedOnline: Boolean(session.verifiedOnline),
      branchApproved: session.branchApproved !== false,
    },
  };
}

/**
 * Always 200 when no valid session — avoids 401 spam in the browser for logged-out users.
 * When the JWT includes name/email (new logins), skips MongoDB entirely.
 * 503 only when a session cookie exists but MongoDB is unreachable (legacy tokens).
 */
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const fromJwt = userFromJwtSession(session);
  if (fromJwt) {
    return NextResponse.json(fromJwt);
  }

  try {
    await connectDB();
  } catch (e) {
    const r = mongoConnectionResponse(e);
    if (r) return r;
    throw e;
  }

  const user = await User.findById(session.userId).select("-password").lean();
  if (!user) {
    return NextResponse.json({ user: null });
  }

  let branchApproved = true;
  if (user.role === "branch" && user.branchId) {
    const b = await Branch.findById(user.branchId).lean();
    branchApproved = Boolean(b?.approved);
  }

  return NextResponse.json({
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      branchId: user.branchId ? String(user.branchId) : null,
      phone: user.phone,
      verifiedOnline: user.verifiedOnline,
      branchApproved,
    },
  });
}
