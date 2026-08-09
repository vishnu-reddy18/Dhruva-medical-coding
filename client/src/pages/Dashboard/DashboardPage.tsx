import AdminLayout from "../../layouts/AdminLayout";

import DashboardHeader from "../components/DashboardHeader";
import StatsGrid from "./components/StatsGrid";
import QuickActions from "./components/QuickActions";
import RecentUsers from "./components/RecentUsers";
import RecentActivity from "./components/RecentActivity";
import DashboardSection from "./components/DashboardSection";
import Announcements from "./components/Announcements";
import DashboardFooter from "./components/DashboardFooter";
import AdminProfile from "./components/AdminProfile";

import { useState } from "react";

import SearchInput from "./components/SearchInput";
import StatusBadge from "../../components/StatusBadge";

export default function DashboardPage() {
  const [search, setSearch] = useState("");
  return (
    <AdminLayout>
      <div
        style={{
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "20px",
        }}
      >
        <StatusBadge status="active">Active</StatusBadge>

        <StatusBadge status="inactive">Inactive</StatusBadge>

        <StatusBadge status="success">Successful</StatusBadge>

        <StatusBadge status="failed">Failed</StatusBadge>

        <StatusBadge status="pending">Pending</StatusBadge>

        <StatusBadge status="info">Information</StatusBadge>
      </div>
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search users..."
      />

      <AdminProfile name="Narendra" />
      <DashboardHeader adminName="Narendra" />

      <StatsGrid />

      <QuickActions />

      <DashboardSection>
        <RecentUsers />

        <RecentActivity />
      </DashboardSection>
      <Announcements />
      <DashboardFooter />
    </AdminLayout>
  );
}
