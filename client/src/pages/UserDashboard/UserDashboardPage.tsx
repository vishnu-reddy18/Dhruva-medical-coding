import {
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  User,
  ExternalLink,
  BookOpen,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import "./UserDashboardPage.css";

interface StoredUser {
  id: string;
  username: string;
  displayName: string;
  mustChangePassword: boolean;
}

export default function UserDashboardPage() {
  const navigate = useNavigate();

  let user: StoredUser | null = null;

  try {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      user = JSON.parse(storedUser);
    }
  } catch {
    user = null;
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("admin");

    navigate("/login", {
      replace: true,
    });
  }

  function handleChangePassword() {
    navigate("/change-password");
  }

  function handleCourseMaterials() {
    navigate("/course-materials");
  }

  return (
    <div className="user-dashboard">
      {/* ==========================================
          SIDEBAR
      ========================================== */}

      <aside className="user-sidebar">
        {/* BRAND */}

        <div className="user-brand">
          <h1>Dhruva</h1>
          <span>Medical Coding</span>
        </div>

        {/* NAVIGATION */}

        <nav className="user-nav">
          {/* DASHBOARD */}

          <button
            type="button"
            className="active"
            onClick={() => navigate("/user-dashboard")}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </button>

          {/* COURSE MATERIALS */}

          <button type="button" onClick={handleCourseMaterials}>
            <BookOpen size={19} />
            <span>Course Materials</span>
          </button>

          {/* SECURITY */}

          <button type="button" onClick={handleChangePassword}>
            <ShieldCheck size={19} />
            <span>Security</span>
          </button>
        </nav>

        {/* LOGOUT */}

        <button type="button" className="user-logout" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      {/* ==========================================
          MAIN
      ========================================== */}

      <main className="user-main">
        {/* HEADER */}

        <header className="user-header">
          <div>
            <h2>Dashboard</h2>

            <p>Welcome back to your portal.</p>
          </div>

          <div className="user-header-profile">
            <div className="user-avatar">
              {user?.displayName?.charAt(0).toUpperCase() ?? "U"}
            </div>

            <div>
              <strong>{user?.displayName ?? "User"}</strong>

              <span>@{user?.username ?? "user"}</span>
            </div>
          </div>
        </header>

        {/* WELCOME */}

        <section className="user-welcome">
          <div className="welcome-icon">
            <User size={26} />
          </div>

          <div>
            <h1>Good to see you, {user?.displayName ?? "User"}!</h1>

            <p>Welcome to your Dhruva Medical Coding portal.</p>
          </div>
        </section>

        {/* CARDS */}

        <section className="user-cards">
          <div className="user-card">
            <div className="user-card-icon">
              <User size={21} />
            </div>

            <div>
              <span>Account</span>
              <strong>Active</strong>
            </div>
          </div>

          <div className="user-card">
            <div className="user-card-icon">
              <ShieldCheck size={21} />
            </div>

            <div>
              <span>Security</span>
              <strong>Protected</strong>
            </div>
          </div>

          <div className="user-card">
            <div className="user-card-icon">
              <BookOpen size={21} />
            </div>

            <div>
              <span>Learning</span>
              <strong>Materials Available</strong>
            </div>
          </div>
        </section>

        {/* COURSE MATERIALS QUICK ACCESS */}

        <section className="user-coding-section">
          <div className="coding-section-content">
            <div className="coding-icon">
              <BookOpen size={24} />
            </div>

            <div>
              <h3>Course Materials</h3>

              <p>
                Access PDFs and other learning materials uploaded by your
                administrators.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="coding-button"
            onClick={handleCourseMaterials}
          >
            View Course Materials
            <BookOpen size={17} />
          </button>
        </section>

        {/* MEDICAL CODING PORTAL */}

        <section className="user-coding-section">
          <div className="coding-section-content">
            <div className="coding-icon">
              <ExternalLink size={24} />
            </div>

            <div>
              <h3>Medical Coding Portal</h3>

              <p>
                Access the Dhruva Medical Coding learning and coding platform.
              </p>
            </div>
          </div>

          <a
            href="https://coding.smha.org/launchCRS.html"
            target="_blank"
            rel="noopener noreferrer"
            className="coding-button"
          >
            Open Coding Website
            <ExternalLink size={17} />
          </a>
        </section>
      </main>
    </div>
  );
}
