import "./AdminProfile.css";

interface AdminProfileProps {
  name: string;
  role?: string;
}

export default function AdminProfile({
  name,
  role = "Administrator",
}: AdminProfileProps) {
  const initial = name.charAt(0).toUpperCase();

  return (
    <div className="admin-profile">
      <div className="admin-avatar">{initial}</div>

      <div className="admin-profile-info">
        <h4>{name}</h4>

        <span>{role}</span>
      </div>
    </div>
  );
}
