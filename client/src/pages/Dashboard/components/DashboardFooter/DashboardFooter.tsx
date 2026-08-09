import "./DashboardFooter.css";

export default function DashboardFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="dashboard-footer">
      <div className="dashboard-footer-brand">
        <strong>Dhruva Medical Coding</strong>

        <span>Admin Portal</span>
      </div>

      <div className="dashboard-footer-info">
        <span>© {year} Dhruva Medical Coding</span>

        <span>Version 1.0.0</span>
      </div>
    </footer>
  );
}
