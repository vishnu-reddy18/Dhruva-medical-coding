import type { ReactNode } from "react";

import "./DashboardSection.css";

interface DashboardSectionProps {
  children: ReactNode;
  className?: string;
}

export default function DashboardSection({
  children,
  className = "",
}: DashboardSectionProps) {
  return <div className={`dashboard-section ${className}`}>{children}</div>;
}
