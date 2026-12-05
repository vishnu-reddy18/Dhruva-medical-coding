import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "./pages/Login/LoginPage";

import Home from "./pages/Home/Home";

import DashboardPage from "./pages/Dashboard/DashboardPage";

import UsersPage from "./pages/Users/UsersPage";

import LoginHistoryPage from "./pages/LoginHistory/LoginHistory";

import SettingsPage from "./pages/Settings/SettingsPage";

import ChangePasswordPage from "./pages/ChangePassword/ChangePassword";

import UserDashboardPage from "./pages/UserDashboard/UserDashboardPage";

import CourseMaterialsPage from "./pages/CourseMaterials/CourseMaterials";

import PDFViewer from "./pages/PDFViewer/PDFViewer";

import AdminCourseMaterials from "./pages/AdminCourseMaterials/AdminCourseMaterials";

import ProtectedRoute from "./routes/ProtectedRoute";

import AdminRoute from "./routes/AdminRoute";

import UserRoute from "./routes/UserRoute";

import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* ==================================================
              PUBLIC
              ================================================== */}

          {/* ==================================================
    PUBLIC
    ================================================== */}

          <Route path="/" element={<Home />} />

          <Route path="/login" element={<LoginPage />} />

          {/* ==================================================
              GENERAL AUTHENTICATION CHECK
              ================================================== */}

          <Route element={<ProtectedRoute />}>
            {/* =================================================
                ADMIN ROUTES
                ================================================= */}

            <Route element={<AdminRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />

              <Route path="/users" element={<UsersPage />} />

              <Route path="/login-history" element={<LoginHistoryPage />} />

              <Route path="/settings" element={<SettingsPage />} />

              <Route
                path="/admin/course-materials"
                element={<AdminCourseMaterials />}
              />
            </Route>

            {/* =================================================
                USER ROUTES
                ================================================= */}

            <Route element={<UserRoute />}>
              <Route path="/user-dashboard" element={<UserDashboardPage />} />

              <Route path="/change-password" element={<ChangePasswordPage />} />

              <Route
                path="/course-materials"
                element={<CourseMaterialsPage />}
              />

              <Route path="/course-materials/:id" element={<PDFViewer />} />
            </Route>
          </Route>

          {/* ==================================================
              DEFAULT
              ================================================== */}

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
