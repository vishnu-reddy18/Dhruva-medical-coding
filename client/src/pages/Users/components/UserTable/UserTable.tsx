import { Eye, KeyRound, Pencil, Trash2, UserCheck, UserX } from "lucide-react";

import StatusBadge from "../../../../components/StatusBadge";

import "./UserTable.css";

export interface User {
  id: string;
  username: string;
  displayName: string;
  isActive: boolean;
  loginCount: number;
  lastLogin: string | null;
  createdAt: string;
}

interface UserTableProps {
  users: User[];
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onResetPassword: (user: User) => void;
  onDelete: (user: User) => void;
}

export default function UserTable({
  users,
  onView,
  onEdit,
  onToggleStatus,
  onResetPassword,
  onDelete,
}: UserTableProps) {
  if (users.length === 0) {
    return <div className="users-empty">No users found.</div>;
  }

  return (
    <div className="user-table-wrapper">
      <table className="user-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Username</th>
            <th>Status</th>
            <th>Logins</th>
            <th>Last Login</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <div className="table-user">
                  <div className="table-avatar">
                    {user.displayName.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <strong>{user.displayName}</strong>
                  </div>
                </div>
              </td>

              <td>
                <span className="table-username">@{user.username}</span>
              </td>

              <td>
                <StatusBadge status={user.isActive ? "active" : "inactive"}>
                  {user.isActive ? "Active" : "Inactive"}
                </StatusBadge>
              </td>

              <td>{user.loginCount}</td>

              <td>
                {user.lastLogin
                  ? new Date(user.lastLogin).toLocaleString()
                  : "Never"}
              </td>

              <td>{new Date(user.createdAt).toLocaleDateString()}</td>

              <td>
                <div className="table-actions">
                  {/* View */}
                  <button
                    type="button"
                    title="View user"
                    onClick={() => onView(user)}
                  >
                    <Eye size={17} />
                  </button>

                  {/* Edit */}
                  <button
                    type="button"
                    title="Edit user"
                    onClick={() => onEdit(user)}
                  >
                    <Pencil size={17} />
                  </button>

                  {/* Reset Password */}
                  <button
                    type="button"
                    title="Reset password"
                    onClick={() => onResetPassword(user)}
                  >
                    <KeyRound size={17} />
                  </button>

                  {/* Activate / Deactivate */}
                  <button
                    type="button"
                    title={user.isActive ? "Deactivate user" : "Activate user"}
                    onClick={() => onToggleStatus(user)}
                  >
                    {user.isActive ? (
                      <UserX size={17} />
                    ) : (
                      <UserCheck size={17} />
                    )}
                  </button>
                  <button
                    type="button"
                    title="Delete user"
                    onClick={() => onDelete(user)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
