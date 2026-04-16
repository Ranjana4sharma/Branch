import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { fetchStudentLiveSessionsForUser } from "@/lib/studentLiveData";
import { LiveSessionCard } from "@/components/student/LiveSessionCard";

export default async function StudentLivePage() {
  const s = await getSession();
  if (!s) redirect("/auth/login?next=/dashboard/student/live");
  if (s.role !== "student") redirect("/dashboard");

  const sessionsRaw = await fetchStudentLiveSessionsForUser(s.userId);
  const sessions = JSON.parse(JSON.stringify(sessionsRaw));

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Sirf un courses ki live classes dikhengi jinke liye aap ne payment ki ho.
      </p>
      {sessions.length === 0 ? (
        <p className="text-sm text-slate-500">
          Abhi koi live class schedule nahi.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sessions.map((sess, i) => (
            <LiveSessionCard
              key={String(sess._id)}
              session={sess}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}
