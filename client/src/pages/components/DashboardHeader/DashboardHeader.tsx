import "./DashboardHeader.css";

interface DashboardHeaderProps {
  adminName: string;
}

export default function DashboardHeader({
  adminName,
}: DashboardHeaderProps) {
  const hour = new Date().getHours();

  let greeting = "Welcome";

  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";
  else greeting = "Good Evening";

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="dashboard-header">

      <div>

        <h1>
          {greeting}, {adminName}
        </h1>

        <p>
          Welcome back to Dhruva Medical Coding
        </p>

      </div>

      <div className="dashboard-date">

        {today}

      </div>

    </div>
  );
}