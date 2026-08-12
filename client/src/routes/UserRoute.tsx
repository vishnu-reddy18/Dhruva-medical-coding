import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function UserRoute() {
  const { user, isAuthenticated } = useAuth();

  /*
   * Not logged in
   */
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  /*
   * Logged in, but not a normal user
   */
  if (!user) {
    return <Navigate to="/dashboard" replace />;
  }

  /*
   * Authenticated user
   */
  return <Outlet />;
}
