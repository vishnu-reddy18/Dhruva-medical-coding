import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

interface ProtectedRouteProps {
  allowedRole?: "admin" | "user";
}

export default function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const { isAuthenticated, admin, user } = useAuth();

  // ------------------------------------------
  // NOT AUTHENTICATED
  // ------------------------------------------

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // ------------------------------------------
  // ROLE DETECTION
  // ------------------------------------------

  const currentRole = admin ? "admin" : user ? "user" : null;

  // ------------------------------------------
  // INVALID SESSION
  // ------------------------------------------

  if (!currentRole) {
    return <Navigate to="/login" replace />;
  }

  // ------------------------------------------
  // ROLE CHECK
  // ------------------------------------------

  if (allowedRole && currentRole !== allowedRole) {
    if (currentRole === "admin") {
      return <Navigate to="/dashboard" replace />;
    }

    return <Navigate to="/user-dashboard" replace />;
  }

  // ------------------------------------------
  // AUTHORIZED
  // ------------------------------------------

  return <Outlet />;
}
