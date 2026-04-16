"use client";

import { memo, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";

const AmbientBackdrop = memo(function AmbientBackdrop() {
  return (
    <div className="ambient-dashboard" aria-hidden>
      <div
        className="ambient-orb -left-[10%] top-0 h-[min(480px,50vw)] w-[min(480px,50vw)] max-w-none"
        style={{
          animationDelay: "0s",
          background:
            "radial-gradient(ellipse 75% 75% at 50% 50%, rgba(139, 92, 246, 0.26), transparent 72%)",
        }}
      />
      <div
        className="ambient-orb right-0 top-[15%] h-[min(400px,45vw)] w-[min(400px,45vw)]"
        style={{
          animationDelay: "-8s",
          animationDuration: "32s",
          background:
            "radial-gradient(ellipse 75% 75% at 50% 50%, rgba(217, 70, 239, 0.2), transparent 72%)",
        }}
      />
      <div
        className="ambient-orb bottom-[5%] left-[20%] h-[min(320px,40vw)] w-[min(320px,40vw)]"
        style={{
          animationDelay: "-14s",
          animationDuration: "26s",
          background:
            "radial-gradient(ellipse 75% 75% at 50% 50%, rgba(6, 182, 212, 0.14), transparent 72%)",
        }}
      />
    </div>
  );
});

export function DashboardShell({ title, nav, badge, children }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const onLogout = useCallback(() => {
    logout();
  }, [logout]);

  return (
    <div className="relative flex min-h-screen">
      <AmbientBackdrop />
      <DashboardSidebar
        nav={nav}
        badge={badge}
        userEmail={user?.email}
        pathname={pathname}
        onLogout={onLogout}
      />
      <div className="relative z-10 flex min-h-screen flex-1 flex-col">
        <DashboardHeader title={title} />
        <main className="flex-1 p-4 md:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
