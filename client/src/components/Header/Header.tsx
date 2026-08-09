import "./Header.css";

export default function Header() {
  return (
    <header className="admin-header">
      <div className="header-title">
        <h2>Dashboard</h2>
      </div>

      <div className="admin-info">
        <span>Welcome, Admin</span>
      </div>
    </header>
  );
}
