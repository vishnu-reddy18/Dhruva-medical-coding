import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import { Upload, Trash2, FileText } from "lucide-react";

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
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [file, setFile] = useState<File | null>(null);

  const [materials, setMaterials] = useState<CourseMaterial[]>([]);

  const [uploading, setUploading] = useState(false);

  const [progress, setProgress] = useState(0);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  /*
   * ==========================================================
   * LOAD MATERIALS
   * ==========================================================
   */

  async function loadMaterials() {
    try {
      const response = await api.get("/materials/admin");

      setMaterials(response.data.materials ?? []);
    } catch (error) {
      console.error("Failed to load materials:", error);
    }
  }

  /*
   * ==========================================================
   * INITIAL LOAD
   * ==========================================================
   */

  useEffect(() => {
    loadMaterials();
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
     * Only PDF
     */

    if (selectedFile.type !== "application/pdf") {
      setError("Only PDF files are allowed.");

      event.target.value = "";
      setFile(null);

      return;
    }

    /*
     * Maximum 25 MB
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
     * Validate title
     */

    if (!title.trim()) {
      setError("Title is required.");

      return;
    }

    /*
     * Validate file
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

      console.log("Signed upload created:", path);

      /*
       * ======================================================
       * STEP 2
       *
       * Upload directly to Supabase.
       *
       * The PDF does NOT pass through Express.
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

      console.log("PDF uploaded to Supabase successfully.");

      /*
       * ======================================================
       * STEP 3
       *
       * Tell backend that upload succeeded.
       *
       * Backend saves metadata in Prisma/Neon.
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
       *
       * Upload completed.
       * ======================================================
       */

      setProgress(100);

      setSuccess("Course material uploaded successfully.");

      /*
       * Reset form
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

      /*
       * Refresh materials
       */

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
   * DELETE MATERIAL
   * ==========================================================
   */

  async function handleDelete(id: string) {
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
        <div>
          <h1>Course Materials</h1>

          <p>Upload and manage course PDF materials.</p>
        </div>
      </div>

      {/* ====================================================
          ERROR MESSAGE
          ==================================================== */}

      {error && <div className="material-message material-error">{error}</div>}

      {/* ====================================================
          SUCCESS MESSAGE
          ==================================================== */}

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
          {/* TITLE */}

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

          {/* DESCRIPTION */}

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

          {/* FILE */}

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

          {/* SELECTED FILE */}

          {file && (
            <div className="selected-file">
              <FileText size={20} />

              <div>
                <strong>{file.name}</strong>

                <span>{formatFileSize(file.size)}</span>
              </div>
            </div>
          )}

          {/* PROGRESS */}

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

          {/* UPLOAD BUTTON */}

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

        {/* EMPTY STATE */}

        {materials.length === 0 ? (
          <div className="empty-materials">
            <FileText size={40} />

            <h3>No materials yet</h3>

            <p>Upload your first course PDF above.</p>
          </div>
        ) : (
          <div className="material-list">
            {materials.map((material) => (
              <div className="material-item" key={material.id}>
                <div className="material-item-icon">
                  <FileText size={24} />
                </div>

                <div className="material-item-info">
                  <h3>{material.title}</h3>

                  {material.description && <p>{material.description}</p>}

                  <span>{material.fileName}</span>
                </div>

                <div className="material-item-actions">
                  <button
                    type="button"
                    onClick={() => handleDelete(material.id)}
                    className="delete-material-btn"
                    title="Delete material"
                  >
                    <Trash2 size={18} />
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
