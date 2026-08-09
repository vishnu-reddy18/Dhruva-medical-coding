import { useState } from "react";
import { X } from "lucide-react";

import api from "../../../../services/api";

import "./AddUserModal.css";

interface AddUserModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

interface CreatedUser {
  username: string;
  displayName: string;
  temporaryPassword: string;
}

export default function AddUserModal({
  onClose,
  onSuccess,
}: AddUserModalProps) {
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [createdUser, setCreatedUser] = useState<CreatedUser | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!displayName.trim() || !username.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/users", {
        username: username.trim(),
        displayName: displayName.trim(),
      });

      const data = response.data.data;

      setCreatedUser({
        username: data.user.username,
        displayName: data.user.displayName,
        temporaryPassword: data.temporaryPassword,
      });

      onSuccess();
    } catch (error: any) {
      console.error("Failed to create user:", error);

      setError(error.response?.data?.message ?? "Failed to create user");
    } finally {
      setLoading(false);
    }
  }

  if (createdUser) {
    return (
      <div className="modal-overlay">
        <div className="add-user-modal">
          <div className="modal-header">
            <div>
              <h2>User Created</h2>
              <p>The user has been created successfully.</p>
            </div>

            <button type="button" className="modal-close" onClick={onClose}>
              <X size={20} />
            </button>
          </div>

          <div className="temporary-password-box">
            <div className="created-user-info">
              <span>Name</span>
              <strong>{createdUser.displayName}</strong>
            </div>

            <div className="created-user-info">
              <span>Username</span>
              <strong>@{createdUser.username}</strong>
            </div>

            <div className="temporary-password">
              <span>Temporary Password</span>

              <strong>{createdUser.temporaryPassword}</strong>
            </div>
          </div>

          <div className="password-warning">
            Save this temporary password securely. The user will be required to
            change it after their first login.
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
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay">
      <div className="add-user-modal">
        <div className="modal-header">
          <div>
            <h2>Add New User</h2>

            <p>Create a new user account.</p>
          </div>

          <button type="button" className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-field">
            <label htmlFor="displayName">Display Name</label>

            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Enter user's name"
              disabled={loading}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="username">Username</label>

            <input
              id="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Enter username"
              disabled={loading}
            />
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
              {loading ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
