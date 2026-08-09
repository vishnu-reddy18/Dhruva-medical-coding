import type { ReactNode } from "react";

import "./Card.css";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export default function Card({ children, className = "" }: CardProps) {
  return <div className={`glass-card ${className}`}>{children}</div>;
}
