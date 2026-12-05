import { useEffect, useState } from "react";
import {
  BookOpen,
  FileText,
  Loader2,
  Eye,
  Link as LinkIcon,
  ExternalLink,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";

import "./CourseMaterials.css";

interface CourseMaterial {
  id: string;
  title: string;
  description?: string | null;
  fileName: string;
  createdAt: string;
  displayOrder: number;
}

interface ResourceLink {
  id: string;
  title: string;
  url: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export default function CourseMaterialsPage() {
  const navigate = useNavigate();
  function goBack() {
    navigate("/user-dashboard", {
      replace: true,
    });
  }
  /*
   * ============================================================
   * COURSE MATERIALS
   * ============================================================
   */

  const [materials, setMaterials] = useState<CourseMaterial[]>([]);

  /*
   * ============================================================
   * RESOURCE LINKS
   * ============================================================
   */

  const [resourceLinks, setResourceLinks] = useState<ResourceLink[]>([]);

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  const [loading, setLoading] = useState(true);

  /*
   * ============================================================
   * ERROR
   * ============================================================
   */

  const [error, setError] = useState("");

  /*
   * ============================================================
   * LOAD DATA
   * ============================================================
   */

  useEffect(() => {
    loadPageData();
  }, []);

  async function loadPageData() {
    try {
      setLoading(true);
      setError("");

      /*
       * Load materials and resource links
       * at the same time.
       */

      const [materialsResponse, resourceLinksResponse] = await Promise.all([
        api.get("/materials"),
        api.get("/resource-links"),
      ]);

      /*
       * --------------------------------------------------------
       * MATERIALS
       * --------------------------------------------------------
       */

      const loadedMaterials: CourseMaterial[] =
        materialsResponse.data.materials ?? [];

      loadedMaterials.sort((a, b) => a.displayOrder - b.displayOrder);

      setMaterials(loadedMaterials);

      /*
       * --------------------------------------------------------
       * RESOURCE LINKS
       * --------------------------------------------------------
       */

      const loadedResourceLinks: ResourceLink[] =
        resourceLinksResponse.data.links ?? [];

      loadedResourceLinks.sort((a, b) => a.displayOrder - b.displayOrder);

      setResourceLinks(loadedResourceLinks);
    } catch (error) {
      console.error(
        "Failed to load course materials and resource links:",
        error,
      );

      setError("Unable to load course materials.");
    } finally {
      setLoading(false);
    }
  }

  /*
   * ============================================================
   * OPEN MATERIAL
   * ============================================================
   */

  function openMaterial(id: string) {
    navigate(`/course-materials/${id}`);
  }

  /*
   * ============================================================
   * OPEN RESOURCE LINK
   * ============================================================
   */

  function openResourceLink(url: string) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  /*
   * ============================================================
   * LOADING STATE
   * ============================================================
   */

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

  /*
   * ============================================================
   * PAGE
   * ============================================================
   */

  return (
    <div className="course-materials-page">
      {/* ======================================================
          PAGE HEADER
          ====================================================== */}

      <div className="course-materials-header">
        <button
          type="button"
          className="course-materials-back-button"
          onClick={goBack}
        >
          ← Back
        </button>

        <div className="course-materials-header-content">
          <div className="course-materials-title-row">
            <BookOpen size={30} />

            <h1>Course Materials</h1>
          </div>

          <p>Read your course materials directly from the platform.</p>
        </div>
      </div>

      {/* ======================================================
          ERROR
          ====================================================== */}

      {error && <div className="materials-error">{error}</div>}

      {/* ======================================================
          COURSE MATERIALS
          ====================================================== */}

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

      {/* ======================================================
          RESOURCE LINKS
          ====================================================== */}

      <section className="resource-links-user-section">
        {/* ----------------------------------------------------
            SECTION HEADER
            ---------------------------------------------------- */}

        <div className="resource-links-user-header">
          <div className="resource-links-user-title">
            <div className="resource-links-user-icon">
              <LinkIcon size={24} />
            </div>

            <div>
              <h2>Resource Links</h2>

              <p>
                Useful websites, documentation, videos and other online
                resources.
              </p>
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------
            EMPTY STATE
            ---------------------------------------------------- */}

        {resourceLinks.length === 0 ? (
          <div className="resource-links-user-empty">
            <LinkIcon size={38} />

            <h3>No resource links available</h3>

            <p>
              Useful resources will appear here when they are added by the
              administrator.
            </p>
          </div>
        ) : (
          <div className="resource-links-user-list">
            {resourceLinks.map((resource, index) => (
              <div className="resource-link-user-card" key={resource.id}>
                {/* ------------------------------------------------
                      NUMBER
                      ------------------------------------------------ */}

                <div className="resource-link-user-number">{index + 1}</div>

                {/* ------------------------------------------------
                      INFORMATION
                      ------------------------------------------------ */}

                <div className="resource-link-user-content">
                  <div className="resource-link-user-title-row">
                    <LinkIcon size={17} />

                    <h3>{resource.title}</h3>
                  </div>

                  <p className="resource-link-user-url">{resource.url}</p>
                </div>

                {/* ------------------------------------------------
                      OPEN BUTTON
                      ------------------------------------------------ */}

                <button
                  type="button"
                  className="resource-link-user-open"
                  onClick={() => openResourceLink(resource.url)}
                >
                  <ExternalLink size={17} />
                  Open
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
