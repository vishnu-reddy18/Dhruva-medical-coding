import type { ReactNode } from "react";

import Card from "../Card";

import "./AuthCard.css";

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function AuthCard({ title, subtitle, children }: Props) {
  return (
    <Card>
      <div className="auth-card">
        <div className="brand">
          <h1>Dhruva Medical Coding</h1>
          <span>Professional Training Platform</span>
        </div>

        <div className="auth-title">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        {children}
      </div>
    </Card>
  );
}
