import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";

import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import api from "../../services/api";

import "./PDFViewer.css";

pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

export default function PDFViewer() {
  const { id } = useParams<{ id: string }>();

  const navigate = useNavigate();

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const [numPages, setNumPages] = useState(0);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  /*
   * ============================================================
   * LOAD PDF
   * ============================================================
   */

  useEffect(() => {
    let objectUrl: string | null = null;

    async function loadPdf() {
      if (!id) {
        setError("Invalid course material.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/materials/${id}/view`, {
          responseType: "blob",
        });

        const blob = new Blob([response.data], {
          type: "application/pdf",
        });

        objectUrl = URL.createObjectURL(blob);

        setPdfUrl(objectUrl);
      } catch (err) {
        console.error("Failed to load PDF:", err);

        setError("Unable to load this course material.");
      } finally {
        setLoading(false);
      }
    }

    loadPdf();

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [id]);

  /*
   * ============================================================
   * DISABLE COMMON DOWNLOAD / PRINT SHORTCUTS
   * ============================================================
   */

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      /*
       * Ctrl + S
       * Cmd + S
       */
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
      }

      /*
       * Ctrl + P
       * Cmd + P
       */
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "p") {
        event.preventDefault();
      }

      /*
       * Ctrl + Shift + S
       */
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "s") {
        event.preventDefault();
      }
    }

    function handleContextMenu(event: MouseEvent) {
      event.preventDefault();
    }

    document.addEventListener("keydown", handleKeyDown);

    document.addEventListener("contextmenu", handleContextMenu);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      document.removeEventListener("contextmenu", handleContextMenu);
    };
  }, []);

  /*
   * ============================================================
   * BACK TO COURSE MATERIALS
   * ============================================================
   *
   * IMPORTANT:
   *
   * We use navigate(-1) here instead of:
   *
   * navigate("/course-materials")
   *
   * This preserves the existing browser history.
   *
   * Desired flow:
   *
   * Dashboard
   *     ↓
   * Course Materials
   *     ↓
   * PDF Viewer
   *
   * PDF Back:
   *
   * PDF Viewer
   *     ↓
   * Course Materials
   *
   * Course Materials Back:
   *
   * Course Materials
   *     ↓
   * Dashboard
   *
   * ============================================================
   */

  function goBackToCourseMaterials() {
    navigate(-1);
  }

  /*
   * ============================================================
   * PDF LOADED
   * ============================================================
   */

  function handleDocumentLoadSuccess({ numPages }: { numPages: number }) {
    console.log("PDF loaded. Total pages:", numPages);

    setNumPages(numPages);
  }

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (loading) {
    return (
      <div className="pdf-viewer-page">
        <div className="pdf-viewer-loading">
          <Loader2 size={38} className="pdf-loading-spinner" />

          <p>Loading course material...</p>
        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * ERROR
   * ============================================================
   */

  if (error || !pdfUrl) {
    return (
      <div className="pdf-viewer-page">
        <div className="pdf-viewer-error">
          <h2>Unable to open course material</h2>

          <p>{error || "The PDF could not be loaded."}</p>

          <button type="button" onClick={goBackToCourseMaterials}>
            <ArrowLeft size={18} />
            Back to Course Materials
          </button>
        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * MAIN VIEWER
   * ============================================================
   */

  return (
    <div
      className="pdf-viewer-page"
      onContextMenu={(event) => event.preventDefault()}
    >
      {/* ======================================================
          HEADER
          ====================================================== */}

      <header className="pdf-viewer-header">
        <button
          type="button"
          className="pdf-back-button"
          onClick={goBackToCourseMaterials}
        >
          <ArrowLeft size={19} />

          <span>Course Materials</span>
        </button>

        <div className="pdf-viewer-title">Course Material</div>

        <div className="pdf-viewer-status">Material</div>
      </header>

      {/* ======================================================
          DOCUMENT
          ====================================================== */}

      <main className="pdf-document-container">
        <Document
          file={{
            url: pdfUrl,
          }}
          onLoadSuccess={handleDocumentLoadSuccess}
          onLoadError={(pdfError) => {
            console.error("PDF.js error:", pdfError);

            setError("Unable to display this PDF.");
          }}
          loading={
            <div className="pdf-document-loading">
              <Loader2 size={32} className="pdf-loading-spinner" />

              <span>Preparing document...</span>
            </div>
          }
          error={
            <div className="pdf-document-error">
              Unable to display this PDF.
            </div>
          }
        >
          <div className="pdf-pages">
            {Array.from(new Array(numPages), (_, index) => (
              <div className="pdf-page" key={`page_${index + 1}`}>
                <Page
                  pageNumber={index + 1}
                  width={850}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                />

                <div className="pdf-page-number">Page {index + 1}</div>
              </div>
            ))}
          </div>
        </Document>
      </main>
    </div>
  );
}
