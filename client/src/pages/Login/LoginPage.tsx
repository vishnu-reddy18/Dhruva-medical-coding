import { useState } from "react";
import { useNavigate } from "react-router-dom";

import AuthLayout from "../../layouts/AuthLayout";
import AuthCard from "../../components/AuthCard";
import Input from "../../components/Input";
import Button from "../../components/Button";

import { useAuth } from "../../context/AuthContext";

import api from "../../services/api";

import "./LoginPage.css";

export default function LoginPage() {
  const navigate = useNavigate();

  const { loginAdmin, loginUser } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [isAdminLogin, setIsAdminLogin] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");

    if (!username.trim()) {
      setError("Please enter your username.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const endpoint = isAdminLogin ? "/auth/admin/login" : "/auth/login";

      const response = await api.post(endpoint, {
        username: username.trim(),
        password,
      });

      const data = response.data.data;

      // ==========================================
      // ADMIN LOGIN
      // ==========================================

      if (isAdminLogin) {
        loginAdmin(data.token, data.admin);

        navigate("/dashboard", {
          replace: true,
        });

        return;
      }

      // ==========================================
      // USER LOGIN
      // ==========================================

      loginUser(data.token, data.user);

      // ==========================================
      // FORCE PASSWORD CHANGE
      // ==========================================

      if (data.user.mustChangePassword) {
        navigate("/change-password", {
          replace: true,
        });

        return;
      }

      // ==========================================
      // USER DASHBOARD
      // ==========================================

      navigate("/user-dashboard", {
        replace: true,
      });
    } catch (error: any) {
      console.error("Login failed:", error);

      setError(error.response?.data?.message ?? "Invalid username or password");
    } finally {
      setLoading(false);
    }
  }

  function handleAdministratorLogin() {
    setIsAdminLogin((current) => !current);

    setUsername("");
    setPassword("");
    setError("");
  }

  return (
    <AuthLayout>
      <AuthCard
        title={isAdminLogin ? "Administrator Login" : "User Login"}
        subtitle={
          isAdminLogin
            ? "Sign in to manage the Dhruva Medical Coding platform."
            : "Sign in to access your account."
        }
      >
        <form onSubmit={handleSubmit}>
          <Input
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <div className="login-error">{error}</div>}

          <Button type="submit" disabled={loading}>
            {loading ? "Signing In..." : "Sign In"}
          </Button>

          <button
            className="admin-link"
            type="button"
            onClick={handleAdministratorLogin}
          >
            {isAdminLogin ? "User Login" : "Administrator Login"}
          </button>
        </form>
      </AuthCard>
    </AuthLayout>
  );
}
