import type { ReactNode } from "react";

import AppBackground from "../../components/Background";

import "./AuthLayout.css";

interface Props {
  children: ReactNode;
}

export default function AuthLayout({ children }: Props) {
  return (
    <>
      <AppBackground />

      <div className="auth-layout">{children}</div>
    </>
  );
}
