import { useState } from "react";
import { Check, Copy, KeyRound, X } from "lucide-react";

import api from "../../../../services/api";

import type { User } from "../UserTable";

import "./ResetPasswordModal.css";

interface ResetPasswordModalProps {
  user: User;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ResetPasswordModal({
  user,
  onClose,
  onSuccess,
}: ResetPasswordModalProps) {
  const [loading, setLoading] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState("");

  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleResetPassword() {
    try {
      setLoading(true);
      setError("");

      const response = await api.post(`/users/${user.id}/reset-password`);

      setTemporaryPassword(response.data.data.temporaryPassword);

      onSuccess();
    } catch (error: any) {
      console.error("Failed to reset password:", error);

      setError(error.response?.data?.message ?? "Failed to reset password");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!temporaryPassword) {
      return;
    }

    try {
      await navigator.clipboard.writeText(temporaryPassword);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Unable to copy password.");
    }
  }

  return (
    <div className="modal-overlay">
      <div className="reset-password-modal">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          disabled={loading}
        >
          <X size={20} />
        </button>

        {!temporaryPassword ? (
          <>
            <div className="reset-password-icon">
              <KeyRound size={28} />
            </div>

            <div className="reset-password-header">
              <h2>Reset Password</h2>

              <p>
                Reset the password for <strong>{user.displayName}</strong>.
              </p>
            </div>

            <div className="reset-password-warning">
              A new temporary password will be generated. The user will be
              required to change it after logging in.
            </div>

            {error && <div className="modal-error">{error}</div>}

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-modal-button"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="button"
                className="primary-modal-button"
                onClick={handleResetPassword}
                disabled={loading}
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="reset-password-success">
              <Check size={30} />
            </div>

            <div className="reset-password-header">
              <h2>Password Reset</h2>

              <p>The password has been reset successfully.</p>
            </div>

            <div className="temporary-password-box">
              <span>Temporary Password</span>

              <div className="temporary-password-value">
                <code>{temporaryPassword}</code>

                <button
                  type="button"
                  onClick={handleCopy}
                  title="Copy password"
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                </button>
              </div>

              {copied && <small>Password copied!</small>}
            </div>

            <div className="reset-password-note">
              Give this temporary password to the user securely. They must
              change it after logging in.
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="primary-modal-button"
                onClick={onClose}
              >
                Done
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
