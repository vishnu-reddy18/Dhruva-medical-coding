import { useEffect, useState } from "react";
import { Users, UserCheck, UserX, History } from "lucide-react";

import StatCard from "../StatCard";
import api from "../../../../services/api";

import "./StatsGrid.css";

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  todayLogins: number;
  newUsersToday: number;
}

export default function StatsGrid() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/dashboard/stats");
        setStats(response.data.data);
      } catch (err: any) {
        console.error("Failed to load dashboard stats:", err);

        setError(
          err.response?.data?.message ?? "Failed to load dashboard statistics",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  if (loading) {
    return <div className="stats-grid-loading">Loading statistics...</div>;
  }

  if (error) {
    return <div className="stats-grid-error">{error}</div>;
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="stats-grid">
      <StatCard
        title="Total Users"
        value={stats.totalUsers}
        icon={<Users size={30} />}
        color="blue"
      />

      <StatCard
        title="Active Users"
        value={stats.activeUsers}
        icon={<UserCheck size={30} />}
        color="green"
      />

      <StatCard
        title="Inactive Users"
        value={stats.inactiveUsers}
        icon={<UserX size={30} />}
        color="red"
      />

      <StatCard
        title="Today's Logins"
        value={stats.todayLogins}
        icon={<History size={30} />}
        color="orange"
      />
    </div>
  );
}
