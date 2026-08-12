import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  Upload,
  Trash2,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileUp,
} from "lucide-react";

import api from "../../services/api";
import supabase from "../../services/supabase";

import "./AdminCourseMaterials.css";

interface CourseMaterial {
  id: string;
  title: string;
  description?: string | null;
  fileName: string;
  storagePath: string;
  createdAt: string;
  uploadedByAdmin?: {
    id: string;
    username: string;
  };
}

interface UploadUrlResponse {
  success: boolean;
  upload: {
    path: string;
    token: string;
  };
}

export default function AdminCourseMaterials() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [file, setFile] = useState<File | null>(null);
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [progress, setProgress] = useState(0);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ------------------------------------------
  // LOAD MATERIALS
  // ------------------------------------------

  async function loadMaterials() {
    try {
      setLoading(true);

      const response = await api.get("/materials/admin");

      setMaterials(response.data.materials ?? []);
    } catch (error) {
      console.error("Failed to load materials:", error);

      setError("Unable to load course materials.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMaterials();
  }, []);

  // ------------------------------------------
  // FILE SELECTION
  // ------------------------------------------

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setError("");
    setSuccess("");
    setProgress(0);

    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (selectedFile.type !== "application/pdf") {
      setError("Only PDF files are allowed.");

      event.target.value = "";
      setFile(null);

      return;
    }

    const MAX_FILE_SIZE = 25 * 1024 * 1024;

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("PDF file must be 25 MB or smaller.");

      event.target.value = "";
      setFile(null);

      return;
    }

    setFile(selectedFile);
  }

  // ------------------------------------------
  // REMOVE SELECTED FILE
  // ------------------------------------------

  function removeSelectedFile() {
    setFile(null);
    setProgress(0);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // ------------------------------------------
  // OPEN FILE PICKER
  // ------------------------------------------

  function openFilePicker() {
    if (!uploading) {
      fileInputRef.current?.click();
    }
  }

  // ------------------------------------------
  // UPLOAD MATERIAL
  // ------------------------------------------

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setProgress(0);

    if (!title.trim()) {
      setError("Please enter a title.");
      return;
    }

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

      // ----------------------------------------
      // STEP 1
      // Create signed upload URL
      // ----------------------------------------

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

      console.log("Signed upload created:", path);

      setProgress(10);

      // ----------------------------------------
      // STEP 2
      // Upload directly to Supabase
      // ----------------------------------------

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

      console.log("PDF uploaded to Supabase successfully.");

      // ----------------------------------------
      // STEP 3
      // Save metadata in Neon
      // ----------------------------------------

      await api.post("/materials/complete", {
        title: title.trim(),
        description: description.trim() || undefined,
        fileName: file.name,
        storagePath: path,
      });

      // ----------------------------------------
      // SUCCESS
      // ----------------------------------------

      setProgress(100);

      setSuccess("Course material uploaded successfully.");

      setTitle("");
      setDescription("");
      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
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

  // ------------------------------------------
  // DELETE MATERIAL
  // ------------------------------------------

  async function handleDelete(id: string) {
    const material = materials.find((item) => item.id === id);

    const confirmed = window.confirm(
      `Delete "${
        material?.title ?? "this course material"
      }"?\n\nThis action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setDeletingId(id);

      await api.delete(`/materials/${id}`);

      setSuccess("Course material deleted successfully.");

      await loadMaterials();
    } catch (error: any) {
      console.error("Delete material failed:", error);

      setError(
        error?.response?.data?.message ?? "Failed to delete course material.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  // ------------------------------------------
  // FORMAT FILE SIZE
  // ------------------------------------------

  function formatFileSize(size: number) {
    if (size < 1024) {
      return `${size} B`;
    }

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  // ------------------------------------------
  // FORMAT DATE
  // ------------------------------------------

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  }

  // ------------------------------------------
  // RENDER
  // ------------------------------------------

  return (
    <div className="admin-materials-page">
      {/* ======================================
          HEADER
          ====================================== */}

      <header className="admin-materials-header">
        <div className="admin-materials-header-icon">
          <FileText size={25} />
        </div>

        <div>
          <h1>Course Materials</h1>

          <p>Upload and manage learning resources for your students.</p>
        </div>
      </header>

      {/* ======================================
          MESSAGES
          ====================================== */}

      {error && (
        <div className="admin-material-message error">
          <AlertCircle size={19} />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Close error"
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="admin-material-message success">
          <CheckCircle2 size={19} />

          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Close success message"
          >
            ×
          </button>
        </div>
      )}

      {/* ======================================
          UPLOAD CARD
          ====================================== */}

      <section className="admin-upload-card">
        <div className="admin-section-header">
          <div className="admin-section-icon">
            <Upload size={20} />
          </div>

          <div>
            <h2>Upload New Material</h2>

            <p>Add a PDF for students to access from their portal.</p>
          </div>
        </div>

        <form className="admin-upload-form" onSubmit={handleUpload}>
          {/* TITLE */}

          <div className="admin-form-group">
            <label htmlFor="material-title">
              Material Title
              <span>*</span>
            </label>

            <input
              id="material-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Introduction to Medical Coding"
              disabled={uploading}
            />
          </div>

          {/* DESCRIPTION */}

          <div className="admin-form-group">
            <label htmlFor="material-description">
              Description
              <small>Optional</small>
            </label>

            <textarea
              id="material-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Briefly describe this course material..."
              rows={4}
              disabled={uploading}
            />
          </div>

          {/* FILE */}

          <div className="admin-form-group">
            <label>
              PDF File
              <span>*</span>
            </label>

            <input
              ref={fileInputRef}
              id="course-material-file"
              className="hidden-file-input"
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFileChange}
              disabled={uploading}
            />

            {!file ? (
              <button
                type="button"
                className="pdf-drop-zone"
                onClick={openFilePicker}
                disabled={uploading}
              >
                <div className="pdf-upload-icon">
                  <FileUp size={28} />
                </div>

                <strong>Choose a PDF file</strong>

                <span>Click to browse your computer</span>

                <small>PDF only • Maximum 25 MB</small>
              </button>
            ) : (
              <div className="selected-pdf">
                <div className="selected-pdf-icon">
                  <FileText size={25} />
                </div>

                <div className="selected-pdf-info">
                  <strong>{file.name}</strong>

                  <span>
                    {formatFileSize(file.size)}
                    {" • "}
                    PDF
                  </span>
                </div>

                {!uploading && (
                  <button
                    type="button"
                    className="remove-file-btn"
                    onClick={removeSelectedFile}
                    aria-label="Remove selected PDF"
                  >
                    ×
                  </button>
                )}
              </div>
            )}
          </div>

          {/* PROGRESS */}

          {uploading && (
            <div className="upload-progress">
              <div className="upload-progress-top">
                <span>Uploading material...</span>

                <strong>{progress}%</strong>
              </div>

              <div className="upload-progress-track">
                <div
                  className="upload-progress-fill"
                  style={{
                    width: `${progress}%`,
                  }}
                />
              </div>

              <small>
                Please don't close this page while the upload is in progress.
              </small>
            </div>
          )}

          {/* BUTTON */}

          <div className="upload-form-footer">
            <span>{file ? "Ready to upload" : "Select a PDF to continue"}</span>

            <button
              type="submit"
              className="upload-material-btn"
              disabled={uploading || !file}
            >
              {uploading ? (
                <>
                  <Loader2 size={18} className="button-spinner" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Upload Material
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* ======================================
          MATERIALS
          ====================================== */}

      <section className="admin-materials-section">
        <div className="admin-section-header materials-header">
          <div className="admin-section-icon">
            <FileText size={20} />
          </div>

          <div>
            <h2>Uploaded Materials</h2>

            <p>
              {materials.length === 0
                ? "No materials uploaded yet."
                : `${materials.length} ${
                    materials.length === 1 ? "material" : "materials"
                  } available`}
            </p>
          </div>

          <div className="materials-count">{materials.length}</div>
        </div>

        {loading ? (
          <div className="materials-loading">
            <Loader2 size={30} className="button-spinner" />

            <p>Loading course materials...</p>
          </div>
        ) : materials.length === 0 ? (
          <div className="materials-empty">
            <div className="empty-icon">
              <FileText size={32} />
            </div>

            <h3>No course materials yet</h3>

            <p>Upload your first PDF using the form above.</p>
          </div>
        ) : (
          <div className="admin-materials-list">
            {materials.map((material) => (
              <article className="admin-material-card" key={material.id}>
                <div className="admin-material-file-icon">
                  <FileText size={25} />
                </div>

                <div className="admin-material-details">
                  <h3>{material.title}</h3>

                  {material.description && <p>{material.description}</p>}

                  <div className="admin-material-meta">
                    <span>
                      <FileText size={14} />
                      PDF
                    </span>

                    <span>{material.fileName}</span>

                    <span>{formatDate(material.createdAt)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="delete-material-btn"
                  onClick={() => handleDelete(material.id)}
                  disabled={deletingId === material.id}
                  title="Delete material"
                >
                  {deletingId === material.id ? (
                    <Loader2 size={18} className="button-spinner" />
                  ) : (
                    <Trash2 size={18} />
                  )}

                  <span>
                    {deletingId === material.id ? "Deleting..." : "Delete"}
                  </span>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
