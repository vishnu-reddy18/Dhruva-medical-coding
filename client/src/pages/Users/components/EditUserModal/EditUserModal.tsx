import { useEffect, useState } from "react";
import { X } from "lucide-react";

import api from "../../../../services/api";

import type { User } from "../UserTable";

import "./EditUserModal.css";

interface EditUserModalProps {
  user: User;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditUserModal({
  user,
  onClose,
  onSuccess,
}: EditUserModalProps) {
  const [displayName, setDisplayName] = useState(user.displayName);

  const [username, setUsername] = useState(user.username);

  const [isActive, setIsActive] = useState(user.isActive);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    setDisplayName(user.displayName);
    setUsername(user.username);
    setIsActive(user.isActive);
  }, [user]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!displayName.trim() || !username.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      setError("");

      await api.put(`/users/${user.id}`, {
        username: username.trim(),
        displayName: displayName.trim(),
        isActive,
      });

      onSuccess();

      onClose();
    } catch (error: any) {
      console.error("Failed to update user:", error);

      setError(error.response?.data?.message ?? "Failed to update user");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="edit-user-modal">
        <div className="modal-header">
          <div>
            <h2>Edit User</h2>

            <p>Update user account information.</p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-field">
            <label htmlFor="edit-display-name">Display Name</label>

            <input
              id="edit-display-name"
              type="text"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              disabled={loading}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="edit-username">Username</label>

            <input
              id="edit-username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              disabled={loading}
            />
          </div>

          <div className="edit-status-row">
            <div>
              <strong>Account Status</strong>

              <p>Control whether this user can log in.</p>
            </div>

            <label className="status-switch">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                disabled={loading}
              />

              <span className="status-slider" />
            </label>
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
              type="submit"
              className="primary-modal-button"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
