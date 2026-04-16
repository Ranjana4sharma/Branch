import Link from "next/link";
import mongoose from "mongoose";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Payment from "@/models/Payment";
import Course from "@/models/Course";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

export default async function StudentDashboard() {
  const s = await getSession();
  if (!s || s.role !== "student") redirect("/dashboard");
  await connectDB();
  const bid = s.branchId;
  const branchOid = bid ? new mongoose.Types.ObjectId(bid) : null;
  const [enrolled, catalog] = await Promise.all([
    Payment.countDocuments({ userId: s.userId, status: "paid" }),
    branchOid
      ? Course.countDocuments({ branchId: branchOid, active: true })
      : 0,
  ]);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        <GlassCard>
          <p className="text-xs font-semibold uppercase text-indigo-500">
            Unlocked courses
          </p>
          <p className="font-display mt-2 text-3xl font-bold">{enrolled}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-xs font-semibold uppercase text-indigo-500">
            Catalog size
          </p>
          <p className="font-display mt-2 text-3xl font-bold">{catalog}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-xs font-semibold uppercase text-indigo-500">
            Quick link
          </p>
          <Link href="/dashboard/student/courses">
            <Button className="mt-3 w-full">Browse courses</Button>
          </Link>
        </GlassCard>
      </div>
      <GlassCard elevated>
        <h2 className="font-display text-xl font-semibold">Next steps</h2>
        <ul className="mt-3 list-inside list-disc space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <li>Unlock a course via Razorpay to access videos & PDFs.</li>
          <li>Complete exams only after purchase—content stays locked.</li>
          <li>Download certificates once your branch issues them.</li>
        </ul>
      </GlassCard>
    </div>
  );
}
