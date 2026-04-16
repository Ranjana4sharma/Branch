import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getStudentCourseListPage } from "@/lib/studentCourseList";
import StudentCoursesClient from "./StudentCoursesClient";

const PAGE_SIZE = 24;

export default async function StudentCoursesPage() {
  const s = await getSession();
  if (!s) redirect("/auth/login?next=/dashboard/student/courses");
  if (s.role !== "student") redirect("/dashboard");

  const { courses, total } = await getStudentCourseListPage(
    s.userId,
    s.branchId,
    PAGE_SIZE,
    0
  );
  const serialized = JSON.parse(JSON.stringify({ courses, total }));

  return (
    <StudentCoursesClient
      initialCourses={serialized.courses}
      initialTotal={serialized.total}
      pageSize={PAGE_SIZE}
    />
  );
}
