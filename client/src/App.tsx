import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "./pages/Login/LoginPage";
import DashboardPage from "./pages/Dashboard/DashboardPage";
import UsersPage from "./pages/Users/UsersPage";
import LoginHistoryPage from "./pages/LoginHistory/LoginHistory";
import SettingsPage from "./pages/Settings/SettingsPage";
import ChangePasswordPage from "./pages/ChangePassword/ChangePassword";
import UserDashboardPage from "./pages/UserDashboard/UserDashboardPage";

import ProtectedRoute from "./routes/ProtectedRoute";

import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* PUBLIC */}

          <Route path="/login" element={<LoginPage />} />

          {/* PROTECTED */}

          <Route element={<ProtectedRoute />}>
            {/* ADMIN */}

            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/users" element={<UsersPage />} />

            <Route path="/login-history" element={<LoginHistoryPage />} />

            <Route path="/settings" element={<SettingsPage />} />

            {/* USER */}

            <Route path="/change-password" element={<ChangePasswordPage />} />

            <Route path="/user-dashboard" element={<UserDashboardPage />} />
          </Route>

          {/* DEFAULT */}

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
