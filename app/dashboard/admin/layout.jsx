import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { adminNav } from "@/lib/dashboardNav";

export default async function AdminLayout({ children }) {
  const s = await getSession();
  if (!s) redirect("/auth/login?next=/dashboard/admin");
  if (s.role !== "admin") redirect("/dashboard");
  return (
    <DashboardShell title="Admin control" nav={adminNav} badge="Admin">
      {children}
    </DashboardShell>
  );
}
