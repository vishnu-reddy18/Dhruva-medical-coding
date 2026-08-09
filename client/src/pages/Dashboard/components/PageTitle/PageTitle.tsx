import type { ReactNode } from "react";

import "./PageTitle.css";

interface PageTitleProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export default function PageTitle({ title, subtitle, action }: PageTitleProps) {
  return (
    <div className="page-title">
      <div className="page-title-content">
        <h1>{title}</h1>

        {subtitle && <p>{subtitle}</p>}
      </div>

      {action && <div className="page-title-action">{action}</div>}
    </div>
  );
}
