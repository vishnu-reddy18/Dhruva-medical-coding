import {
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  User,
  Clock,
  ExternalLink,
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

    navigate("/", {
      replace: true,
    });
  }

  function handleChangePassword() {
    navigate("/change-password");
  }

  return (
    <div className="user-dashboard">
      {/* SIDEBAR */}

      <aside className="user-sidebar">
        <div className="user-brand">
          <h1>Dhruva</h1>
          <span>Medical Coding</span>
        </div>

        <nav className="user-nav">
          <button className="active">
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button onClick={handleChangePassword}>
            <ShieldCheck size={19} />
            Security
          </button>
        </nav>

        <button className="user-logout" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* MAIN */}

      <main className="user-main">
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
              <Clock size={21} />
            </div>

            <div>
              <span>Session</span>

              <strong>Active</strong>
            </div>
          </div>
        </section>

        {/* SECURITY NOTICE */}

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
