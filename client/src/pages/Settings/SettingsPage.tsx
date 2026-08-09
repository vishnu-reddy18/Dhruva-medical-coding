import { useState } from "react";
import { Lock, LogOut, Shield } from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";
import Button from "../../components/Button";

import api from "../../services/api";

import "./SettingsPage.css";

export default function SettingsPage() {
  const [oldPassword, setOldPassword] = useState("");

  const [newPassword, setNewPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  async function handleChangePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!oldPassword) {
      setError("Please enter your current password.");
      return;
    }

    if (!newPassword) {
      setError("Please enter a new password.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (oldPassword === newPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/admin/change-password", {
        oldPassword,
        newPassword,
      });

      setMessage(response.data.message ?? "Password changed successfully.");

      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      console.error("Failed to change admin password:", error);

      setError(error.response?.data?.message ?? "Failed to change password.");
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");

    window.location.href = "/";
  }

  return (
    <AdminLayout>
      <div className="settings-page">
        <div className="settings-header">
          <div>
            <h1>Settings</h1>

            <p>Manage your administrator account and security settings.</p>
          </div>
        </div>

        {/* SECURITY */}

        <section className="settings-card">
          <div className="settings-card-header">
            <div className="settings-icon">
              <Shield size={21} />
            </div>

            <div>
              <h2>Security</h2>

              <p>Change your administrator password.</p>
            </div>
          </div>

          <form className="settings-form" onSubmit={handleChangePassword}>
            <div className="settings-field">
              <label>Current Password</label>

              <div className="password-input">
                <Lock size={17} />

                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Enter current password"
                />
              </div>
            </div>

            <div className="settings-field">
              <label>New Password</label>

              <div className="password-input">
                <Lock size={17} />

                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />
              </div>
            </div>

            <div className="settings-field">
              <label>Confirm New Password</label>

              <div className="password-input">
                <Lock size={17} />

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
              </div>
            </div>

            {error && <div className="settings-error">{error}</div>}

            {message && <div className="settings-success">{message}</div>}

            <div className="settings-actions">
              <Button type="submit" disabled={loading}>
                {loading ? "Changing Password..." : "Change Password"}
              </Button>
            </div>
          </form>
        </section>

        {/* SESSION */}

        <section className="settings-card">
          <div className="settings-card-header">
            <div className="settings-icon">
              <LogOut size={21} />
            </div>

            <div>
              <h2>Session</h2>

              <p>Sign out of the administrator account on this device.</p>
            </div>
          </div>

          <div className="settings-session">
            <Button variant="danger" onClick={handleLogout}>
              <LogOut size={17} />
              Logout
            </Button>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
