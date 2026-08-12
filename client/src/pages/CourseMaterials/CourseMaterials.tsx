import { useEffect, useState } from "react";
import { BookOpen, FileText, Loader2, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";

import "./CourseMaterials.css";

interface CourseMaterial {
  id: string;
  title: string;
  description?: string | null;
  fileName: string;
  createdAt: string;
}

export default function CourseMaterialsPage() {
  const navigate = useNavigate();

  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadMaterials();
  }, []);

  async function loadMaterials() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/materials");

      setMaterials(response.data.materials ?? []);
    } catch (error) {
      console.error("Failed to load course materials:", error);

      setError("Unable to load course materials.");
    } finally {
      setLoading(false);
    }
  }

  function openMaterial(id: string) {
    navigate(`/course-materials/${id}`);
  }

  if (loading) {
    return (
      <div className="course-materials-page">
        <div className="materials-loading">
          <Loader2 className="materials-spinner" size={32} />
          <p>Loading course materials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="course-materials-page">
      <div className="course-materials-header">
        <div>
          <div className="course-materials-title-row">
            <BookOpen size={30} />

            <h1>Course Materials</h1>
          </div>

          <p>Read your course materials directly from the platform.</p>
        </div>
      </div>

      {error && <div className="materials-error">{error}</div>}

      {!error && materials.length === 0 && (
        <div className="materials-empty">
          <FileText size={48} />

          <h2>No course materials yet</h2>

          <p>
            Course materials will appear here when they are uploaded by the
            administrator.
          </p>
        </div>
      )}

      {materials.length > 0 && (
        <div className="materials-grid">
          {materials.map((material) => (
            <div className="material-card" key={material.id}>
              <div className="material-icon">
                <FileText size={30} />
              </div>

              <div className="material-content">
                <h2>{material.title}</h2>

                {material.description && <p>{material.description}</p>}

                <span className="material-file-name">{material.fileName}</span>
              </div>

              <button
                type="button"
                className="material-read-button"
                onClick={() => openMaterial(material.id)}
              >
                <Eye size={18} />
                Read
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
