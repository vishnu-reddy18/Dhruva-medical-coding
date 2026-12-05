import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  Upload,
  Trash2,
  FileText,
  Eye,
  ArrowUp,
  ArrowDown,
  Link as LinkIcon,
  Pencil,
  X,
  Plus,
  ArrowLeft,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import api from "../../services/api";
import supabase from "../../services/supabase";

import "./AdminCourseMaterials.css";

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

interface CourseMaterial {
  id: string;
  title: string;
  description?: string | null;
  fileName: string;
  storagePath: string;
  displayOrder: number;
  createdAt: string;

  uploadedByAdmin?: {
    id: string;
    username: string;
  };
}

interface ResourceLink {
  id: string;
  title: string;
  url: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface UploadUrlResponse {
  success: boolean;

  upload: {
    path: string;
    token: string;
  };
}

/*
 * ============================================================
 * COMPONENT
 * ============================================================
 */

export default function AdminCourseMaterials() {
  const navigate = useNavigate();

  /*
   * ==========================================================
   * UPLOAD FORM STATE
   * ==========================================================
   */

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [file, setFile] = useState<File | null>(null);

  /*
   * ==========================================================
   * MATERIAL STATE
   * ==========================================================
   */

  const [materials, setMaterials] = useState<CourseMaterial[]>([]);

  /*
   * ==========================================================
   * RESOURCE LINK STATE
   * ==========================================================
   */

  const [resourceLinks, setResourceLinks] = useState<ResourceLink[]>([]);

  /*
   * ==========================================================
   * UPLOAD STATE
   * ==========================================================
   */

  const [uploading, setUploading] = useState(false);

  const [progress, setProgress] = useState(0);

  /*
   * ==========================================================
   * RESOURCE LINK FORM STATE
   * ==========================================================
   */

  const [showLinkForm, setShowLinkForm] = useState(false);

  const [linkTitle, setLinkTitle] = useState("");

  const [linkUrl, setLinkUrl] = useState("");

  /*
   * ==========================================================
   * EDIT RESOURCE LINK STATE
   * ==========================================================
   */

  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);

  /*
   * ==========================================================
   * LINK LOADING STATE
   * ==========================================================
   */

  const [linkLoading, setLinkLoading] = useState(false);

  /*
   * ==========================================================
   * MESSAGE STATE
   * ==========================================================
   */

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  /*
   * ==========================================================
   * BACK TO ADMIN DASHBOARD
   * ==========================================================
   */

  function handleBackToDashboard() {
    navigate("/dashboard");
  }

  /*
   * ==========================================================
   * LOAD MATERIALS
   * ==========================================================
   */

  async function loadMaterials() {
    try {
      const response = await api.get("/materials/admin");

      const loadedMaterials: CourseMaterial[] = response.data.materials ?? [];

      loadedMaterials.sort((a, b) => a.displayOrder - b.displayOrder);

      setMaterials(loadedMaterials);
    } catch (error) {
      console.error("Failed to load materials:", error);

      setError("Failed to load course materials.");
    }
  }

  /*
   * ==========================================================
   * LOAD RESOURCE LINKS
   * ==========================================================
   */

  async function loadResourceLinks() {
    try {
      const response = await api.get("/resource-links");

      const loadedLinks: ResourceLink[] = response.data.links ?? [];

      loadedLinks.sort((a, b) => a.displayOrder - b.displayOrder);

      setResourceLinks(loadedLinks);
    } catch (error) {
      console.error("Failed to load resource links:", error);

      setError("Failed to load resource links.");
    }
  }

  /*
   * ==========================================================
   * INITIAL LOAD
   * ==========================================================
   */

  useEffect(() => {
    loadMaterials();
    loadResourceLinks();
  }, []);

  /*
   * ==========================================================
   * FILE SELECTION
   * ==========================================================
   */

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setError("");
    setSuccess("");
    setProgress(0);

    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      setFile(null);
      return;
    }

    /*
     * --------------------------------------------------------
     * ONLY PDF
     * --------------------------------------------------------
     */

    if (selectedFile.type !== "application/pdf") {
      setError("Only PDF files are allowed.");

      event.target.value = "";

      setFile(null);

      return;
    }

    /*
     * --------------------------------------------------------
     * MAXIMUM 25 MB
     * --------------------------------------------------------
     */

    const MAX_FILE_SIZE = 25 * 1024 * 1024;

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("PDF file must be 25 MB or smaller.");

      event.target.value = "";

      setFile(null);

      return;
    }

    setFile(selectedFile);
  }

  /*
   * ==========================================================
   * UPLOAD MATERIAL
   * ==========================================================
   */

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setProgress(0);

    /*
     * --------------------------------------------------------
     * VALIDATE TITLE
     * --------------------------------------------------------
     */

    if (!title.trim()) {
      setError("Title is required.");

      return;
    }

    /*
     * --------------------------------------------------------
     * VALIDATE FILE
     * --------------------------------------------------------
     */

    if (!file) {
      setError("Please select a PDF file.");

      return;
    }

    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");

      return;
    }

    const MAX_FILE_SIZE = 25 * 1024 * 1024;

    if (file.size > MAX_FILE_SIZE) {
      setError("PDF file must be 25 MB or smaller.");

      return;
    }

    try {
      setUploading(true);

      /*
       * ======================================================
       * STEP 1
       *
       * Ask backend for signed upload URL/token.
       * ======================================================
       */

      const response = await api.post<UploadUrlResponse>(
        "/materials/upload-url",
        {
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
        },
      );

      if (!response.data.success) {
        throw new Error("Failed to create upload authorization.");
      }

      const { path, token } = response.data.upload;

      /*
       * ======================================================
       * STEP 2
       *
       * Upload directly to Supabase.
       * ======================================================
       */

      setProgress(10);

      const { error: uploadError } = await supabase.storage
        .from("course-materials")
        .uploadToSignedUrl(path, token, file, {
          contentType: "application/pdf",
          cacheControl: "3600",
        });

      if (uploadError) {
        console.error("Supabase signed upload error:", uploadError);

        throw new Error(
          uploadError.message || "Failed to upload PDF to storage.",
        );
      }

      setProgress(90);

      /*
       * ======================================================
       * STEP 3
       *
       * Save metadata in backend.
       * ======================================================
       */

      await api.post("/materials/complete", {
        title: title.trim(),

        description: description.trim() || undefined,

        fileName: file.name,

        storagePath: path,
      });

      /*
       * ======================================================
       * STEP 4
       * ======================================================
       */

      setProgress(100);

      setSuccess("Course material uploaded successfully.");

      /*
       * RESET FORM
       */

      setTitle("");

      setDescription("");

      setFile(null);

      const fileInput = document.getElementById(
        "course-material-file",
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }

      await loadMaterials();
    } catch (error: any) {
      console.error("Course material upload failed:", error);

      const backendMessage = error?.response?.data?.message;

      setError(
        backendMessage ?? error?.message ?? "Failed to upload course material.",
      );
    } finally {
      setUploading(false);
    }
  }

  /*
   * ==========================================================
   * VIEW MATERIAL
   * ==========================================================
   */

  async function handleView(id: string) {
    let newWindow: Window | null = null;

    try {
      setError("");
      setSuccess("");

      /*
       * Open tab immediately.
       */

      newWindow = window.open("", "_blank");

      if (!newWindow) {
        setError("Please allow pop-ups for this website to view the PDF.");

        return;
      }

      newWindow.document.write(`
        <div
          style="
            font-family: Arial, sans-serif;
            padding: 30px;
            text-align: center;
          "
        >
          Loading PDF...
        </div>
      `);

      /*
       * Request PDF.
       */

      const response = await api.get(`/materials/${id}/admin-view`, {
        responseType: "blob",
      });

      /*
       * Create temporary URL.
       */

      const pdfBlob = new Blob([response.data], {
        type: "application/pdf",
      });

      const pdfUrl = URL.createObjectURL(pdfBlob);

      /*
       * Display PDF.
       */

      newWindow.location.href = pdfUrl;

      /*
       * Release URL later.
       */

      setTimeout(() => {
        URL.revokeObjectURL(pdfUrl);
      }, 60_000);
    } catch (error: any) {
      console.error("View material failed:", error);

      if (newWindow) {
        newWindow.close();
      }

      setError(
        error?.response?.data?.message ?? "Failed to open course material.",
      );
    }
  }

  /*
   * ==========================================================
   * MOVE MATERIAL
   * ==========================================================
   */

  async function handleMoveMaterial(id: string, direction: "up" | "down") {
    try {
      setError("");
      setSuccess("");

      await api.patch(`/materials/${id}/order/${direction}`);

      await loadMaterials();

      setSuccess(
        direction === "up"
          ? "Material moved up successfully."
          : "Material moved down successfully.",
      );
    } catch (error: any) {
      console.error("Move material failed:", error);

      setError(
        error?.response?.data?.message ?? "Failed to change material order.",
      );
    }
  }

  /*
   * ==========================================================
   * DELETE MATERIAL
   * ==========================================================
   */

  async function handleDeleteMaterial(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this course material?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.delete(`/materials/${id}`);

      setSuccess("Course material deleted successfully.");

      await loadMaterials();
    } catch (error: any) {
      console.error("Delete material failed:", error);

      setError(
        error?.response?.data?.message ?? "Failed to delete course material.",
      );
    }
  }

  /*
   * ==========================================================
   * OPEN ADD LINK FORM
   * ==========================================================
   */

  function openAddLinkForm() {
    setEditingLinkId(null);

    setLinkTitle("");
    setLinkUrl("");

    setShowLinkForm(true);

    setError("");
    setSuccess("");
  }

  /*
   * ==========================================================
   * CANCEL LINK FORM
   * ==========================================================
   */

  function cancelLinkForm() {
    setShowLinkForm(false);

    setLinkTitle("");
    setLinkUrl("");

    setEditingLinkId(null);
  }

  /*
   * ==========================================================
   * VALIDATE RESOURCE URL
   * ==========================================================
   */

  function validateResourceUrl(value: string) {
    try {
      const parsed = new URL(value);

      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  /*
   * ==========================================================
   * ADD RESOURCE LINK
   * ==========================================================
   */

  async function handleAddResourceLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!linkTitle.trim()) {
      setError("Link title is required.");

      return;
    }

    if (!linkUrl.trim()) {
      setError("Link URL is required.");

      return;
    }

    if (!validateResourceUrl(linkUrl.trim())) {
      setError("Please enter a valid HTTP or HTTPS URL.");

      return;
    }

    try {
      setLinkLoading(true);

      setError("");
      setSuccess("");

      await api.post("/resource-links", {
        title: linkTitle.trim(),

        url: linkUrl.trim(),
      });

      await loadResourceLinks();

      setShowLinkForm(false);

      setLinkTitle("");
      setLinkUrl("");

      setSuccess("Resource link added successfully.");
    } catch (error: any) {
      console.error("Add resource link failed:", error);

      setError(
        error?.response?.data?.message ?? "Failed to add resource link.",
      );
    } finally {
      setLinkLoading(false);
    }
  }

  /*
   * ==========================================================
   * START EDIT RESOURCE LINK
   * ==========================================================
   */

  function startEditingResourceLink(link: ResourceLink) {
    setEditingLinkId(link.id);

    setLinkTitle(link.title);

    setLinkUrl(link.url);

    setShowLinkForm(true);

    setError("");
    setSuccess("");
  }

  /*
   * ==========================================================
   * UPDATE RESOURCE LINK
   * ==========================================================
   */

  async function handleUpdateResourceLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingLinkId) {
      return;
    }

    if (!linkTitle.trim()) {
      setError("Link title is required.");

      return;
    }

    if (!linkUrl.trim()) {
      setError("Link URL is required.");

      return;
    }

    if (!validateResourceUrl(linkUrl.trim())) {
      setError("Please enter a valid HTTP or HTTPS URL.");

      return;
    }

    try {
      setLinkLoading(true);

      setError("");
      setSuccess("");

      await api.patch(`/resource-links/${editingLinkId}`, {
        title: linkTitle.trim(),

        url: linkUrl.trim(),
      });

      await loadResourceLinks();

      setEditingLinkId(null);

      setShowLinkForm(false);

      setLinkTitle("");
      setLinkUrl("");

      setSuccess("Resource link updated successfully.");
    } catch (error: any) {
      console.error("Update resource link failed:", error);

      setError(
        error?.response?.data?.message ?? "Failed to update resource link.",
      );
    } finally {
      setLinkLoading(false);
    }
  }

  /*
   * ==========================================================
   * DELETE RESOURCE LINK
   * ==========================================================
   */

  async function handleDeleteResourceLink(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this resource link?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.delete(`/resource-links/${id}`);

      await loadResourceLinks();

      setSuccess("Resource link deleted successfully.");
    } catch (error: any) {
      console.error("Delete resource link failed:", error);

      setError(
        error?.response?.data?.message ?? "Failed to delete resource link.",
      );
    }
  }

  /*
   * ==========================================================
   * MOVE RESOURCE LINK
   * ==========================================================
   */

  async function handleMoveResourceLink(id: string, direction: "up" | "down") {
    try {
      setError("");
      setSuccess("");

      await api.patch(`/resource-links/${id}/order/${direction}`);

      await loadResourceLinks();

      setSuccess(
        direction === "up"
          ? "Resource link moved up successfully."
          : "Resource link moved down successfully.",
      );
    } catch (error: any) {
      console.error("Move resource link failed:", error);

      setError(
        error?.response?.data?.message ??
          "Failed to change resource link order.",
      );
    }
  }

  /*
   * ==========================================================
   * FORMAT FILE SIZE
   * ==========================================================
   */

  function formatFileSize(size: number) {
    if (size < 1024) {
      return `${size} B`;
    }

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  /*
   * ==========================================================
   * RENDER
   * ==========================================================
   */

  return (
    <div className="admin-course-materials">
      {/* ====================================================
          HEADER
          ==================================================== */}

      <div className="course-materials-header">
        <div className="course-materials-header-left">
          <button
            type="button"
            className="course-materials-back-button"
            onClick={handleBackToDashboard}
          >
            <ArrowLeft size={18} />

            <span>Back to Dashboard</span>
          </button>

          <div>
            <h1>Course Materials</h1>

            <p>Upload and manage course PDF materials.</p>
          </div>
        </div>
      </div>

      {/* ====================================================
          GLOBAL MESSAGE
          ==================================================== */}

      {error && <div className="material-message material-error">{error}</div>}

      {success && (
        <div className="material-message material-success">{success}</div>
      )}

      {/* ====================================================
          UPLOAD CARD
          ==================================================== */}

      <div className="course-material-upload-card">
        <div className="upload-card-header">
          <Upload size={22} />

          <div>
            <h2>Upload Course Material</h2>

            <p>PDF files up to 25 MB</p>
          </div>
        </div>

        <form onSubmit={handleUpload}>
          <div className="form-group">
            <label htmlFor="material-title">Title</label>

            <input
              id="material-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter material title"
              disabled={uploading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="material-description">Description</label>

            <textarea
              id="material-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter a description"
              rows={4}
              disabled={uploading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="course-material-file">PDF File</label>

            <input
              id="course-material-file"
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFileChange}
              disabled={uploading}
            />
          </div>

          {file && (
            <div className="selected-file">
              <FileText size={20} />

              <div>
                <strong>{file.name}</strong>

                <span>{formatFileSize(file.size)}</span>
              </div>
            </div>
          )}

          {uploading && (
            <div className="upload-progress-container">
              <div className="upload-progress-header">
                <span>Uploading PDF...</span>

                <span>{progress}%</span>
              </div>

              <div className="upload-progress-bar">
                <div
                  className="upload-progress-fill"
                  style={{
                    width: `${progress}%`,
                  }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="upload-material-btn"
          >
            <Upload size={18} />

            {uploading ? `Uploading ${progress}%` : "Upload PDF"}
          </button>
        </form>
      </div>

      {/* ====================================================
          MATERIAL LIST
          ==================================================== */}

      <div className="course-material-list">
        <div className="material-list-header">
          <div>
            <h2>Uploaded Materials</h2>

            <p>
              {materials.length} material
              {materials.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {materials.length === 0 ? (
          <div className="empty-materials">
            <FileText size={40} />

            <h3>No materials yet</h3>

            <p>Upload your first course PDF above.</p>
          </div>
        ) : (
          <div className="material-list">
            {materials.map((material, index) => (
              <div className="material-item" key={material.id}>
                <div className="material-item-icon">
                  <FileText size={24} />
                </div>

                <div className="material-item-info">
                  <h3>
                    {index + 1}. {material.title}
                  </h3>

                  {material.description && <p>{material.description}</p>}

                  <span>{material.fileName}</span>
                </div>

                <div className="material-item-actions">
                  <button
                    type="button"
                    onClick={() => handleView(material.id)}
                    className="view-material-btn"
                    title="View material"
                  >
                    <Eye size={17} />
                    View
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMoveMaterial(material.id, "up")}
                    className="order-material-btn"
                    disabled={index === 0}
                    title="Move material up"
                  >
                    <ArrowUp size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMoveMaterial(material.id, "down")}
                    className="order-material-btn"
                    disabled={index === materials.length - 1}
                    title="Move material down"
                  >
                    <ArrowDown size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteMaterial(material.id)}
                    className="delete-material-btn"
                    title="Delete material"
                  >
                    <Trash2 size={17} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ====================================================
          RESOURCE LINKS SECTION
          ==================================================== */}

      <div className="resource-links-section">
        <div className="resource-links-header">
          <div className="resource-links-heading">
            <div className="resource-links-icon">
              <LinkIcon size={22} />
            </div>

            <div>
              <h2>Resource Links</h2>

              <p>
                Manage useful websites, documentation, videos and other online
                resources.
              </p>
            </div>
          </div>

          {!showLinkForm && (
            <button
              type="button"
              className="add-resource-link-btn"
              onClick={openAddLinkForm}
            >
              <Plus size={18} />
              Add Resource
            </button>
          )}
        </div>

        {/* ==================================================
            ADD / EDIT FORM
            ================================================== */}

        {showLinkForm && (
          <form
            className="resource-link-form"
            onSubmit={
              editingLinkId ? handleUpdateResourceLink : handleAddResourceLink
            }
          >
            <div className="resource-link-form-title">
              <div>
                {editingLinkId ? <Pencil size={19} /> : <Plus size={19} />}
              </div>

              <div>
                <h3>
                  {editingLinkId ? "Edit Resource Link" : "Add Resource Link"}
                </h3>

                <p>Add a title and the website URL.</p>
              </div>
            </div>

            <div className="resource-link-form-fields">
              <div className="form-group">
                <label htmlFor="resource-link-title">Title</label>

                <input
                  id="resource-link-title"
                  type="text"
                  value={linkTitle}
                  onChange={(event) => setLinkTitle(event.target.value)}
                  placeholder="e.g. Python Documentation"
                  disabled={linkLoading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="resource-link-url">URL</label>

                <input
                  id="resource-link-url"
                  type="url"
                  value={linkUrl}
                  onChange={(event) => setLinkUrl(event.target.value)}
                  placeholder="https://example.com"
                  disabled={linkLoading}
                />
              </div>
            </div>

            <div className="resource-link-form-actions">
              <button
                type="submit"
                className="save-resource-link-btn"
                disabled={linkLoading}
              >
                {editingLinkId ? "Save Changes" : "Add Resource"}
              </button>

              <button
                type="button"
                className="cancel-resource-link-btn"
                onClick={cancelLinkForm}
                disabled={linkLoading}
              >
                <X size={17} />
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* ==================================================
            LINK LIST
            ================================================== */}

        {resourceLinks.length === 0 ? (
          <div className="empty-resource-links">
            <LinkIcon size={38} />

            <h3>No resource links yet</h3>

            <p>
              Add useful websites and online resources using the button above.
            </p>

            {!showLinkForm && (
              <button
                type="button"
                className="empty-add-link-btn"
                onClick={openAddLinkForm}
              >
                <Plus size={17} />
                Add First Resource
              </button>
            )}
          </div>
        ) : (
          <div className="resource-links-list">
            {resourceLinks.map((link, index) => (
              <div className="resource-link-item" key={link.id}>
                <div className="resource-link-number">{index + 1}</div>

                <div className="resource-link-main">
                  <div className="resource-link-title-row">
                    <LinkIcon size={17} />

                    <h3>{link.title}</h3>
                  </div>

                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="resource-link-url"
                  >
                    {link.url}
                  </a>
                </div>

                <div className="resource-link-actions">
                  <button
                    type="button"
                    onClick={() => handleMoveResourceLink(link.id, "up")}
                    disabled={index === 0}
                    className="resource-order-btn"
                    title="Move resource up"
                  >
                    <ArrowUp size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMoveResourceLink(link.id, "down")}
                    disabled={index === resourceLinks.length - 1}
                    className="resource-order-btn"
                    title="Move resource down"
                  >
                    <ArrowDown size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => startEditingResourceLink(link)}
                    className="resource-edit-btn"
                    title="Edit resource"
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteResourceLink(link.id)}
                    className="resource-delete-btn"
                    title="Delete resource"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
