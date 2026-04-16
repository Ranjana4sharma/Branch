import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const COOKIE = "lms_token";
const JWT_SECRET = process.env.JWT_SECRET || "dev-only-change-me";

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

/**
 * Rich JWT payload so /api/auth/me can skip MongoDB on each navigation (big latency win on Atlas).
 * @param {object} user — Mongoose doc or plain object with _id, name, email, role, branchId, etc.
 * @param {{ branchApproved?: boolean }} [opts]
 */
export function jwtSessionPayload(user, opts = {}) {
  const branchApproved = opts.branchApproved !== false;
  const id = user._id ?? user.id;
  return {
    userId: String(id),
    role: user.role,
    branchId: user.branchId != null ? String(user.branchId) : null,
    name: String(user.name || ""),
    email: String(user.email || ""),
    branchApproved,
    phone: user.phone != null ? String(user.phone) : "",
    verifiedOnline: Boolean(user.verifiedOnline),
  };
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function setAuthCookie(token) {
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAuthCookie() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  const data = verifyToken(token);
  if (!data || typeof data !== "object" || !data.userId) return null;
  return {
    userId: data.userId,
    role: data.role,
    branchId: data.branchId || null,
    name: data.name,
    email: data.email,
    branchApproved: data.branchApproved,
    phone: data.phone,
    verifiedOnline: data.verifiedOnline,
  };
}

export function getTokenFromRequest(req) {
  const header = req.headers.get("authorization");
  if (header?.startsWith("Bearer ")) return header.slice(7);
  const cookie = req.headers.get("cookie");
  if (!cookie) return null;
  const match = cookie.match(new RegExp(`${COOKIE}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export async function requireAuth(req) {
  const token = getTokenFromRequest(req);
  if (!token) return { error: "Unauthorized", status: 401 };
  const data = verifyToken(token);
  if (!data?.userId)
    return { error: "Unauthorized", status: 401 };
  return {
    session: {
      userId: data.userId,
      role: data.role,
      branchId: data.branchId || null,
    },
  };
}
