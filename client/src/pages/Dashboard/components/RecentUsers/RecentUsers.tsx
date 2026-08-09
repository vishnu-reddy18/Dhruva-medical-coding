import { useEffect, useState } from "react";

import api from "../../../../services/api";

import "./RecentUsers.css";

interface User {
  id: string;
  username: string;
  displayName: string;
  isActive: boolean;
  loginCount: number;
  lastLogin: string | null;
  createdAt: string;
}

export default function RecentUsers() {
  const [users, setUsers] = useState<User[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchRecentUsers() {
      try {
        setLoading(true);

        setError("");

        const response = await api.get("/users");

        const allUsers: User[] = response.data.data;

        // Backend already sorts by newest first.
        // We only need the first 5 for the dashboard.
        setUsers(allUsers.slice(0, 5));
      } catch (error: any) {
        console.error("Failed to load recent users:", error);

        setError(error.response?.data?.message ?? "Failed to load users");
      } finally {
        setLoading(false);
      }
    }

    fetchRecentUsers();
  }, []);

  return (
    <div className="recent-users">
      <div className="recent-users-header">
        <div>
          <h2>Recent Users</h2>

          <p>Recently registered users</p>
        </div>

        <button type="button">View All</button>
      </div>

      {loading && <div className="recent-users-message">Loading users...</div>}

      {!loading && error && (
        <div className="recent-users-message recent-users-error">{error}</div>
      )}

      {!loading && !error && users.length === 0 && (
        <div className="recent-users-message">No users found.</div>
      )}

      {!loading && !error && users.length > 0 && (
        <div className="recent-users-list">
          {users.map((user) => (
            <div className="user-item" key={user.id}>
              <div className="avatar">
                {user.displayName.charAt(0).toUpperCase()}
              </div>

              <div className="user-details">
                <h4>{user.displayName}</h4>

                <p>@{user.username}</p>
              </div>

              <span
                className={`status ${user.isActive ? "active" : "inactive"}`}
              >
                {user.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
