import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { connectDB } from "@/lib/db";
import Branch from "@/models/Branch";
import { mongoConnectionResponse } from "@/lib/mongoHttp";

const getApprovedBranchesCached = unstable_cache(
  async () => {
    await connectDB();
    return Branch.find({ approved: true })
      .select("name code _id")
      .lean();
  },
  ["approved-branches"],
  { revalidate: 120, tags: ["branches"] }
);

export async function GET() {
  try {
    const rows = await getApprovedBranchesCached();
    return NextResponse.json({
      branches: rows.map((b) => ({
        id: String(b._id),
        name: b.name,
        code: b.code,
      })),
    });
  } catch (e) {
    const r = mongoConnectionResponse(e);
    if (r) return r;
    throw e;
  }
}
