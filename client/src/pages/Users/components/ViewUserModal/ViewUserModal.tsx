import { useEffect, useState } from "react";
import {
  CheckCircle,
  Clock,
  Globe,
  Monitor,
  UserCircle,
  X,
  XCircle,
} from "lucide-react";

import api from "../../../../services/api";

import type { User } from "../UserTable";

import "./ViewUserModal.css";

interface UserDetails extends User {
  mustChangePassword: boolean;
}

interface LoginHistory {
  id: number;
  loginTime: string;
  ipAddress: string | null;
  browser: string | null;
  device: string | null;
  success: boolean;
}

interface ViewUserModalProps {
  user: User;
  onClose: () => void;
}

export default function ViewUserModal({ user, onClose }: ViewUserModalProps) {
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);

  const [loginHistory, setLoginHistory] = useState<LoginHistory[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUserDetails() {
      try {
        setLoading(true);
        setError("");

        const [userResponse, historyResponse] = await Promise.all([
          api.get(`/users/${user.id}`),
          api.get(`/users/${user.id}/login-history`),
        ]);

        setUserDetails(userResponse.data.data);

        setLoginHistory(historyResponse.data.data);
      } catch (error: any) {
        console.error("Failed to load user details:", error);

        setError(
          error.response?.data?.message ?? "Failed to load user details",
        );
      } finally {
        setLoading(false);
      }
    }

    loadUserDetails();
  }, [user.id]);

  return (
    <div className="modal-overlay">
      <div className="view-user-modal">
        {/* CLOSE */}

        <button type="button" className="modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        {/* HEADER */}

        <div className="view-user-header">
          <div className="view-user-avatar">
            {user.displayName.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2>{user.displayName}</h2>

            <p>@{user.username}</p>
          </div>
        </div>

        {loading && (
          <div className="view-user-message">Loading user details...</div>
        )}

        {!loading && error && <div className="view-user-error">{error}</div>}

        {!loading && !error && userDetails && (
          <>
            {/* ACCOUNT INFORMATION */}

            <section className="user-details-section">
              <div className="section-title">
                <UserCircle size={18} />

                <h3>Account Information</h3>
              </div>

              <div className="user-info-grid">
                <div className="user-info-item">
                  <span>Status</span>

                  <strong
                    className={
                      userDetails.isActive ? "text-success" : "text-danger"
                    }
                  >
                    {userDetails.isActive ? "Active" : "Inactive"}
                  </strong>
                </div>

                <div className="user-info-item">
                  <span>Login Count</span>

                  <strong>{userDetails.loginCount}</strong>
                </div>

                <div className="user-info-item">
                  <span>Last Login</span>

                  <strong>
                    {userDetails.lastLogin
                      ? new Date(userDetails.lastLogin).toLocaleString()
                      : "Never"}
                  </strong>
                </div>

                <div className="user-info-item">
                  <span>Created</span>

                  <strong>
                    {new Date(userDetails.createdAt).toLocaleDateString()}
                  </strong>
                </div>

                <div className="user-info-item">
                  <span>Password Status</span>

                  <strong
                    className={
                      userDetails.mustChangePassword
                        ? "text-warning"
                        : "text-success"
                    }
                  >
                    {userDetails.mustChangePassword
                      ? "Change required"
                      : "Up to date"}
                  </strong>
                </div>
              </div>
            </section>

            {/* LOGIN HISTORY */}

            <section className="user-details-section">
              <div className="section-title">
                <Clock size={18} />

                <h3>Login History</h3>

                <span className="history-count">{loginHistory.length}</span>
              </div>

              {loginHistory.length === 0 ? (
                <div className="no-login-history">No login attempts found.</div>
              ) : (
                <div className="login-history-list">
                  {loginHistory.map((login) => (
                    <div className="login-history-item" key={login.id}>
                      <div
                        className={
                          login.success
                            ? "login-status success"
                            : "login-status failed"
                        }
                      >
                        {login.success ? (
                          <CheckCircle size={18} />
                        ) : (
                          <XCircle size={18} />
                        )}
                      </div>

                      <div className="login-main">
                        <div className="login-result">
                          {login.success ? "Successful login" : "Failed login"}
                        </div>

                        <div className="login-time">
                          {new Date(login.loginTime).toLocaleString()}
                        </div>

                        <div className="login-meta">
                          <span>
                            <Globe size={13} />

                            {login.ipAddress ?? "Unknown IP"}
                          </span>

                          <span>
                            <Monitor size={13} />

                            {login.device ?? "Unknown device"}
                          </span>

                          <span>{login.browser ?? "Unknown browser"}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <div className="view-user-footer">
          <button type="button" className="close-user-button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
