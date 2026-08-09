import { useState } from "react";
import { useNavigate } from "react-router-dom";

import AuthLayout from "../../layouts/AuthLayout";
import AuthCard from "../../components/AuthCard";
import Input from "../../components/Input";
import Button from "../../components/Button";

import api from "../../services/api";

import "./ChangePasswordPage.css";

export default function ChangePasswordPage() {
  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ------------------------------------------
  // CHECK WHETHER THIS IS A FIRST-TIME CHANGE
  // ------------------------------------------

  let mustChangePassword = false;

  const storedUser = localStorage.getItem("user");

  if (storedUser) {
    try {
      const user = JSON.parse(storedUser);

      mustChangePassword = user.mustChangePassword === true;
    } catch {
      mustChangePassword = false;
    }
  }

  // ------------------------------------------
  // CHANGE PASSWORD
  // ------------------------------------------

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    // ------------------------------------------
    // VALIDATION
    // ------------------------------------------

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

      const response = await api.post("/auth/change-password", {
        oldPassword,
        newPassword,
      });

      setSuccess(response.data.message ?? "Password changed successfully.");

      // ------------------------------------------
      // UPDATE LOCAL USER DATA
      // ------------------------------------------

      const currentUser = localStorage.getItem("user");

      if (currentUser) {
        try {
          const user = JSON.parse(currentUser);

          user.mustChangePassword = false;

          localStorage.setItem("user", JSON.stringify(user));
        } catch {
          // Ignore invalid user data
        }
      }

      // Clear form

      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // ------------------------------------------
      // REDIRECT
      // ------------------------------------------

      setTimeout(() => {
        navigate("/user-dashboard", {
          replace: true,
        });
      }, 800);
    } catch (error: any) {
      console.error("Failed to change password:", error);

      setError(error.response?.data?.message ?? "Failed to change password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <AuthCard
        title={
          mustChangePassword ? "Change Temporary Password" : "Change Password"
        }
        subtitle={
          mustChangePassword
            ? "You must change your temporary password before continuing."
            : "Update your account password to keep your account secure."
        }
      >
        <form onSubmit={handleSubmit} className="login-form">
          <Input
            label="Current Password"
            type="password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
          />

          <Input
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <Input
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          {error && <div className="login-error">{error}</div>}

          {success && <div className="login-success">{success}</div>}

          <Button type="submit" disabled={loading}>
            {loading ? "Changing Password..." : "Change Password"}
          </Button>

          {!mustChangePassword && (
            <button
              type="button"
              className="admin-link"
              onClick={() =>
                navigate("/user-dashboard", {
                  replace: true,
                })
              }
            >
              Back to Dashboard
            </button>
          )}
        </form>
      </AuthCard>
    </AuthLayout>
  );
}
