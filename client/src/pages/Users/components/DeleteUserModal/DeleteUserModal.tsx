import { useState } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";

import api from "../../../../services/api";

import type { User } from "../UserTable";

import "./DeleteUserModal.css";

interface DeleteUserModalProps {
  user: User;
  onClose: () => void;
  onSuccess: () => void;
}

export default function DeleteUserModal({
  user,
  onClose,
  onSuccess,
}: DeleteUserModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    try {
      setLoading(true);
      setError("");

      await api.delete(`/users/${user.id}`);

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Failed to delete user:", error);

      setError(error.response?.data?.message ?? "Failed to delete user");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="delete-user-modal">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          disabled={loading}
        >
          <X size={20} />
        </button>

        <div className="delete-user-icon">
          <AlertTriangle size={28} />
        </div>

        <div className="delete-user-header">
          <h2>Delete User</h2>

          <p>
            Are you sure you want to delete <strong>{user.displayName}</strong>?
          </p>
        </div>

        <div className="delete-user-warning">
          <Trash2 size={16} />

          <span>
            This action cannot be undone. The user's account and login history
            will be permanently deleted.
          </span>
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
            className="delete-modal-button"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete User"}
          </button>
        </div>
      </div>
    </div>
  );
}
