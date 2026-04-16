"use client";

import { Button } from "@/components/ui/Button";

export function PrintSplitButton({ className = "" }) {
  const print = () => {
    window.print();
  };
  return (
    <Button type="button" variant="ghost" className={`no-print ${className}`} onClick={print}>
      Print / Save as PDF
    </Button>
  );
}
