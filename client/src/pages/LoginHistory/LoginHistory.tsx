import { useEffect, useState } from "react";
import { CheckCircle, XCircle } from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";

import "./LoginHistoryPage.css";

interface LoginHistory {
  id: string;
  loginTime: string;
  ipAddress: string | null;
  browser: string | null;
  device: string | null;
  success: boolean;

  user: {
    username: string;
    displayName: string;
  };
}

export default function LoginHistoryPage() {
  const [history, setHistory] = useState<LoginHistory[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchLoginHistory() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard/login-history");

      setHistory(response.data.data);
    } catch (error: any) {
      console.error("Failed to load login history:", error);

      setError(error.response?.data?.message ?? "Failed to load login history");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLoginHistory();
  }, []);

  return (
    <AdminLayout>
      <div className="login-history-page">
        <div className="login-history-header">
          <div>
            <h1>Login History</h1>

            <p>Monitor recent user login attempts</p>
          </div>

          <button
            type="button"
            className="refresh-button"
            onClick={fetchLoginHistory}
          >
            Refresh
          </button>
        </div>

        {loading && (
          <div className="history-message">Loading login history...</div>
        )}

        {!loading && error && (
          <div className="history-message history-error">{error}</div>
        )}

        {!loading && !error && history.length === 0 && (
          <div className="history-message">No login history found.</div>
        )}

        {!loading && !error && history.length > 0 && (
          <div className="history-table-container">
            <table className="history-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Status</th>
                  <th>Date & Time</th>
                  <th>IP Address</th>
                  <th>Browser</th>
                  <th>Device</th>
                </tr>
              </thead>

              <tbody>
                {history.map((login) => (
                  <tr key={login.id}>
                    <td>
                      <div className="history-user">
                        <div className="history-avatar">
                          {login.user.displayName.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{login.user.displayName}</strong>

                          <span>@{login.user.username}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={
                          login.success
                            ? "history-status success"
                            : "history-status failed"
                        }
                      >
                        {login.success ? (
                          <CheckCircle size={15} />
                        ) : (
                          <XCircle size={15} />
                        )}

                        {login.success ? "Successful" : "Failed"}
                      </span>
                    </td>

                    <td>{new Date(login.loginTime).toLocaleString()}</td>

                    <td>{login.ipAddress ?? "Unknown"}</td>

                    <td>{login.browser ?? "Unknown"}</td>

                    <td>{login.device ?? "Unknown"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
