import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { studentNav } from "@/lib/dashboardNav";

export default async function StudentLayout({ children }) {
  const s = await getSession();
  if (!s) redirect("/auth/login?next=/dashboard/student");
  if (s.role !== "student") redirect("/dashboard");
  return (
    <DashboardShell title="Student workspace" nav={studentNav} badge="Student">
      {children}
    </DashboardShell>
  );
}
