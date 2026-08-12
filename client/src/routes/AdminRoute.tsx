import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function AdminRoute() {
  const { admin, isAuthenticated } = useAuth();

  /*
   * Not logged in
   */
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  /*
   * Logged in, but not an admin
   */
  if (!admin) {
    return <Navigate to="/user-dashboard" replace />;
  }

  /*
   * Authenticated admin
   */
  return <Outlet />;
}
