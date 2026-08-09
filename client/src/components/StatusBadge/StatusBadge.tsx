import type { ReactNode } from "react";

import "./StatusBadge.css";

type StatusType =
  | "active"
  | "inactive"
  | "success"
  | "failed"
  | "pending"
  | "info";

interface StatusBadgeProps {
  status: StatusType;
  children: ReactNode;
}

export default function StatusBadge({ status, children }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-${status}`}>
      <span className="status-dot" />

      <span className="status-label">{children}</span>
    </span>
  );
}
