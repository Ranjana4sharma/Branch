import mongoose from "mongoose";
import Branch from "@/models/Branch";

export function branchFilter(session, extra = {}) {
  if (session.role === "admin") return extra;
  if (session.role === "branch" && session.branchId) {
    return {
      ...extra,
      branchId: new mongoose.Types.ObjectId(session.branchId),
    };
  }
  return extra;
}

export async function assertBranchApproved(branchId) {
  if (!branchId) return false;
  const b = await Branch.findById(branchId).lean();
  return b?.approved === true;
}

export function canAccessBranchResource(session, docBranchId) {
  if (session.role === "admin") return true;
  if (session.role !== "branch") return false;
  if (!session.branchId || !docBranchId) return false;
  return String(docBranchId) === String(session.branchId);
}
