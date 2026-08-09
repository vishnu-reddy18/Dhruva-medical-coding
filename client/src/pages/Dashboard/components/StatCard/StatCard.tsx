import type { ReactNode } from "react";

import "./StatCard.css";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: ReactNode;
  color?: "blue" | "green" | "orange" | "red";
}

export default function StatCard({
  title,
  value,
  icon,
  color = "blue",
}: StatCardProps) {
  return (
    <div className={`stat-card stat-${color}`}>
      <div className="stat-icon">{icon}</div>

      <div className="stat-info">
        <h3>{title}</h3>

        <h2>{value}</h2>
      </div>
    </div>
  );
}
