import {
  LayoutDashboard,
  Users,
  History,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

import { useAuth } from "../../context/AuthContext";

import "./Sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();

  const { logout } = useAuth();

  const [isOpen, setIsOpen] = useState(false);

  // ------------------------------------------
  // CLOSE SIDEBAR
  // ------------------------------------------

  function closeSidebar() {
    setIsOpen(false);
  }

  // ------------------------------------------
  // LOGOUT
  // ------------------------------------------

  function handleLogout() {
    logout();

    setIsOpen(false);

    navigate("/login", {
      replace: true,
    });
  }

  return (
    <>
      {/* ======================================
          MOBILE MENU BUTTON
      ====================================== */}

      <button
        type="button"
        className={`mobile-menu-btn ${isOpen ? "menu-button-hidden" : ""}`}
        onClick={() => setIsOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
      >
        <Menu size={25} />
      </button>

      {/* ======================================
          MOBILE OVERLAY
      ====================================== */}

      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* ======================================
          SIDEBAR
      ====================================== */}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        {/* ====================================
            SIDEBAR HEADER
        ==================================== */}

        <div className="sidebar-top">
          <div className="sidebar-logo">
            <h2>Dhruva</h2>

            <span>Medical Coding</span>
          </div>

          {/* MOBILE CLOSE BUTTON */}

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={closeSidebar}
            aria-label="Close navigation menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* ====================================
            NAVIGATION
        ==================================== */}

        <nav className="sidebar-nav">
          <Link to="/dashboard" onClick={closeSidebar}>
            <LayoutDashboard size={20} />

            <span>Dashboard</span>
          </Link>

          <Link to="/users" onClick={closeSidebar}>
            <Users size={20} />

            <span>Users</span>
          </Link>

          <Link to="/login-history" onClick={closeSidebar}>
            <History size={20} />

            <span>Login History</span>
          </Link>

          <Link to="/settings" onClick={closeSidebar}>
            <Settings size={20} />

            <span>Settings</span>
          </Link>
        </nav>

        {/* ====================================
            LOGOUT
        ==================================== */}

        <button type="button" className="logout-btn" onClick={handleLogout}>
          <LogOut size={20} />

          <span>Logout</span>
        </button>
      </aside>
    </>
  );
}
