import {
  Megaphone,
  ChevronRight,
} from "lucide-react";

import "./Announcements.css";

interface Announcement {
  id: number;
  title: string;
  description: string;
  date: string;
  type: "Important" | "Update" | "Info";
}

const announcements: Announcement[] = [
  {
    id: 1,
    title: "New Training Batch",
    description:
      "A new medical coding training batch will begin shortly.",
    date: "Today",
    type: "Important",
  },
  {
    id: 2,
    title: "System Update",
    description:
      "The platform has been updated with improved user management.",
    date: "Yesterday",
    type: "Update",
  },
  {
    id: 3,
    title: "Training Resources",
    description:
      "New ICD-10 and CPT learning resources are now available.",
    date: "2 days ago",
    type: "Info",
  },
];

export default function Announcements() {
  return (
    <div className="announcements">

      <div className="announcements-header">

        <div className="announcements-title">

          <div className="announcements-icon">
            <Megaphone size={20} />
          </div>

          <div>
            <h2>Announcements</h2>

            <p>
              Important updates and notifications
            </p>
          </div>

        </div>

        <button className="announcements-view">
          View All
        </button>

      </div>

      <div className="announcements-list">

        {announcements.map((announcement) => (
          <div
            className="announcement-item"
            key={announcement.id}
          >

            <div className="announcement-content">

              <div className="announcement-top">

                <h3>
                  {announcement.title}
                </h3>

                <span
                  className={`announcement-badge ${announcement.type.toLowerCase()}`}
                >
                  {announcement.type}
                </span>

              </div>

              <p>
                {announcement.description}
              </p>

              <span className="announcement-date">
                {announcement.date}
              </span>

            </div>

            <button className="announcement-arrow">
              <ChevronRight size={18} />
            </button>

          </div>
        ))}

      </div>

    </div>
  );
}
