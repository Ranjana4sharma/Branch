"use client";

import { memo } from "react";
import { Button } from "@/components/ui/Button";

export const BranchStudentsTable = memo(function BranchStudentsTable({
  students,
  onToggleVerify,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border)]">
            <th className="py-2">Name</th>
            <th>Email</th>
            <th>Verified</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s._id} className="border-b border-[var(--border)]/60">
              <td className="py-2">{s.name}</td>
              <td>{s.email}</td>
              <td>{s.verifiedOnline ? "Yes" : "No"}</td>
              <td>
                <Button
                  type="button"
                  variant="ghost"
                  className="py-1 text-xs"
                  onClick={() => onToggleVerify(s._id, !s.verifiedOnline)}
                >
                  Toggle
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
