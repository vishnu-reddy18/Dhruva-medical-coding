import { useEffect, useState } from "react";

import api from "../../../../services/api";

import "./RecentActivity.css";

interface LoginActivity {
  id: number;
  loginTime: string;
  success: boolean;
  user: {
    username: string;
    displayName: string;
  } | null;
}

function formatLoginTime(loginTime: string) {
  const loginDate = new Date(loginTime);
  const now = new Date();

  const difference = now.getTime() - loginDate.getTime();

  const seconds = Math.floor(difference / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  return loginDate.toLocaleDateString();
}

export default function RecentActivity() {
  const [activities, setActivities] = useState<LoginActivity[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchRecentLogins() {
      try {
        setLoading(true);

        setError("");

        const response = await api.get("/dashboard/recent-logins");

        setActivities(response.data.data);
      } catch (error: any) {
        console.error("Failed to load recent login activity:", error);

        setError(
          error.response?.data?.message ?? "Failed to load login activity",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchRecentLogins();
  }, []);

  return (
    <div className="recent-activity">
      <div className="recent-activity-header">
        <div>
          <h2>Recent Login Activity</h2>

          <p>Latest login attempts</p>
        </div>

        <button type="button">View All</button>
      </div>

      {loading && (
        <div className="activity-message">Loading login activity...</div>
      )}

      {!loading && error && (
        <div className="activity-message activity-error">{error}</div>
      )}

      {!loading && !error && activities.length === 0 && (
        <div className="activity-message">No login activity found.</div>
      )}

      {!loading && !error && activities.length > 0 && (
        <div className="activity-list">
          {activities.map((activity) => (
            <div className="activity-item" key={activity.id}>
              <div
                className={`activity-indicator ${
                  activity.success ? "success" : "failed"
                }`}
              />

              <div className="activity-info">
                <h4>
                  {activity.user?.displayName ??
                    activity.user?.username ??
                    "Unknown User"}
                </h4>

                <p>
                  {activity.user?.username
                    ? `@${activity.user.username}`
                    : "User"}{" "}
                  · {formatLoginTime(activity.loginTime)}
                </p>
              </div>

              <span
                className={`activity-status ${
                  activity.success ? "success-text" : "failed-text"
                }`}
              >
                {activity.success ? "Successful" : "Failed"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
