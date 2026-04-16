import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function DashboardHome() {
  const s = await getSession();
  if (!s) redirect("/auth/login?next=/dashboard");
  if (s.role === "student") redirect("/dashboard/student");
  if (s.role === "branch") redirect("/dashboard/branch");
  if (s.role === "admin") redirect("/dashboard/admin");
  redirect("/");
}
