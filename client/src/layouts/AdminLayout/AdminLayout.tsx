import type { ReactNode } from "react";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import AppBackground from "../../components/Background";

import "./AdminLayout.css";

interface Props {
  children: ReactNode;
}

export default function AdminLayout({ children }: Props) {
  return (
    <>
      <AppBackground />

      <Sidebar />

      <div className="admin-container">
        <Header />

        <main className="admin-content">{children}</main>
      </div>
    </>
  );
}
