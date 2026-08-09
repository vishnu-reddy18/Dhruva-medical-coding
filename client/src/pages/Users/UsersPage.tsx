import { useEffect, useState } from "react";

import { useSearchParams } from "react-router-dom";

import { Plus } from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";

import PageTitle from "../Dashboard/components/PageTitle";
import SearchInput from "../Dashboard/components/SearchInput";
import Button from "../../components/Button";

import UserTable, { type User } from "./components/UserTable";

import AddUserModal from "./components/AddUserModal";

import api from "../../services/api";

import "./UsersPage.css";
import EditUserModal from "./components/EditUserModal";

import ResetPasswordModal from "./components/ResetPasswordModal";

import DeleteUserModal from "./components/DeleteUserModal";

import ViewUserModal from "./components/ViewUserModal";

export default function UsersPage() {
  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [searchParams] = useSearchParams();

  const [users, setUsers] = useState<User[]>([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [resettingUser, setResettingUser] = useState<User | null>(null);

  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const [viewingUser, setViewingUser] = useState<User | null>(null);

  // --------------------------------------------------
  // GET ALL USERS
  // --------------------------------------------------

  async function fetchUsers() {
    try {
      setLoading(true);

      setError("");

      const response = await api.get("/users");

      setUsers(response.data.data);
    } catch (error: any) {
      console.error("Failed to load users:", error);

      setError(error.response?.data?.message ?? "Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  // --------------------------------------------------
  // SEARCH USERS
  // --------------------------------------------------

  async function searchUsers(query: string) {
    if (!query.trim()) {
      await fetchUsers();
      return;
    }

    try {
      setLoading(true);

      setError("");

      const response = await api.get("/users/search", {
        params: {
          query,
        },
      });

      setUsers(response.data.data);
    } catch (error: any) {
      console.error("Failed to search users:", error);

      setError(error.response?.data?.message ?? "Search failed");
    } finally {
      setLoading(false);
    }
  }

  // --------------------------------------------------
  // INITIAL LOAD
  // --------------------------------------------------

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (searchParams.get("action") === "add") {
      setShowAddUserModal(true);
    }
  }, [searchParams]);
  // --------------------------------------------------
  // SEARCH WITH SMALL DELAY
  // --------------------------------------------------

  useEffect(() => {
    const timer = setTimeout(() => {
      searchUsers(search);
    }, 400);

    return () => {
      clearTimeout(timer);
    };
  }, [search]);

  // --------------------------------------------------
  // VIEW USER
  // --------------------------------------------------

  function handleView(user: User) {
    setViewingUser(user);
  }

  // --------------------------------------------------
  // EDIT USER
  // --------------------------------------------------

  function handleEdit(user: User) {
    setEditingUser(user);
  }

  // --------------------------------------------------
  // ACTIVATE / DEACTIVATE USER
  // --------------------------------------------------

  async function handleToggleStatus(user: User) {
    try {
      setError("");

      if (user.isActive) {
        await api.patch(`/users/${user.id}/deactivate`);
      } else {
        await api.patch(`/users/${user.id}/activate`);
      }

      await fetchUsers();
    } catch (error: any) {
      console.error("Failed to update user status:", error);

      setError(error.response?.data?.message ?? "Failed to update user status");
    }
  }
  function handleResetPassword(user: User) {
    setResettingUser(user);
  }

  function handleDelete(user: User) {
    setDeletingUser(user);
  }

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <AdminLayout>
      {/* PAGE HEADER */}
      <PageTitle title="Users" subtitle="Manage registered users" />

      {/* TOOLBAR */}
      <div className="users-toolbar">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by username or name..."
        />

        <Button
          onClick={() => {
            console.log("ADD USER BUTTON CLICKED");
            setShowAddUserModal(true);
          }}
        >
          <Plus size={18} />
          Add User
        </Button>
      </div>

      {/* LOADING */}
      {loading && <div className="users-message">Loading users...</div>}

      {/* ERROR */}
      {!loading && error && (
        <div className="users-message users-error">{error}</div>
      )}

      {/* USER TABLE */}
      {!loading && !error && (
        <UserTable
          users={users}
          onView={handleView}
          onEdit={handleEdit}
          onToggleStatus={handleToggleStatus}
          onResetPassword={handleResetPassword}
          onDelete={handleDelete}
        />
      )}

      {/* ADD USER MODAL */}
      {showAddUserModal && (
        <AddUserModal
          onClose={() => setShowAddUserModal(false)}
          onSuccess={fetchUsers}
        />
      )}
      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSuccess={fetchUsers}
        />
      )}
      {resettingUser && (
        <ResetPasswordModal
          user={resettingUser}
          onClose={() => setResettingUser(null)}
          onSuccess={fetchUsers}
        />
      )}
      {deletingUser && (
        <DeleteUserModal
          user={deletingUser}
          onClose={() => setDeletingUser(null)}
          onSuccess={fetchUsers}
        />
      )}
      {viewingUser && (
        <ViewUserModal
          user={viewingUser}
          onClose={() => setViewingUser(null)}
        />
      )}
    </AdminLayout>
  );
}
