import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

interface NoticeProps {
  /** Use "alert" for urgent problems, or "status" for other changes. */
  role?: "alert" | "status";
  isError?: boolean;
  className?: string;
  children: ReactNode;
}

/** A message about something that happened, or a problem. */
export function Notice({
  role,
  isError = false,
  className,
  children,
}: NoticeProps) {
  return (
    <p
      role={role}
      className={cn(
        "rounded-2xl border bg-card p-4 text-sm wrap-anywhere sm:px-5",
        isError ? "text-danger" : "text-accent",
        className,
      )}
    >
      {children}
    </p>
  );
}
