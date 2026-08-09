import { UserPlus, Users, History, Settings } from "lucide-react";

import { useNavigate } from "react-router-dom";

import "./QuickActions.css";

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <div className="quick-actions">
      {/* ADD USER */}

      <button
        type="button"
        className="quick-action"
        onClick={() => navigate("/users?action=add")}
      >
        <div className="quick-action-icon">
          <UserPlus size={20} />
        </div>

        <div>
          <strong>Add User</strong>

          <span>Create a new user account</span>
        </div>
      </button>

      {/* MANAGE USERS */}

      <button
        type="button"
        className="quick-action"
        onClick={() => navigate("/users")}
      >
        <div className="quick-action-icon">
          <Users size={20} />
        </div>

        <div>
          <strong>Manage Users</strong>

          <span>View and manage users</span>
        </div>
      </button>

      {/* LOGIN HISTORY */}

      <button
        type="button"
        className="quick-action"
        onClick={() => navigate("/login-history")}
      >
        <div className="quick-action-icon">
          <History size={20} />
        </div>

        <div>
          <strong>Login History</strong>

          <span>View recent login activity</span>
        </div>
      </button>

      {/* SETTINGS */}

      <button
        type="button"
        className="quick-action"
        onClick={() => navigate("/settings")}
      >
        <div className="quick-action-icon">
          <Settings size={20} />
        </div>

        <div>
          <strong>Settings</strong>

          <span>Manage administrator settings</span>
        </div>
      </button>
    </div>
  );
}
