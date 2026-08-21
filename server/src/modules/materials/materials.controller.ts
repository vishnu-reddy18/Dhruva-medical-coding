import { Response } from "express";

import { AuthRequest } from "../../middleware/auth.middleware";

import {
  createCourseMaterialUploadUrl,
  completeCourseMaterialUpload,
  getCourseMaterials,
  getCourseMaterialById,
  deleteCourseMaterial,
  getCourseMaterialFile,
  moveMaterialUp,
  moveMaterialDown,
} from "./materials.service";
/*
 * ============================================================
 * CREATE UPLOAD URL
 * ============================================================
 *
 * ADMIN ONLY
 *
 * The PDF itself is NOT sent through Express.
 *
 * Express creates a temporary signed upload URL.
 *
 * The browser uploads directly to Supabase Storage.
 *
 * ============================================================
 */

export async function createUploadUrl(req: AuthRequest, res: Response) {
  try {
    const adminId = req.admin?.adminId;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { fileName, fileType, fileSize } = req.body;

    /*
     * --------------------------------------------------------
     * FILE NAME
     * --------------------------------------------------------
     */

    if (!fileName || typeof fileName !== "string") {
      return res.status(400).json({
        success: false,
        message: "File name is required",
      });
    }

    /*
     * --------------------------------------------------------
     * FILE TYPE
     * --------------------------------------------------------
     */

    if (fileType !== "application/pdf") {
      return res.status(400).json({
        success: false,
        message: "Only PDF files are allowed",
      });
    }

    /*
     * --------------------------------------------------------
     * FILE SIZE
     * --------------------------------------------------------
     */

    const MAX_FILE_SIZE = 25 * 1024 * 1024;

    if (typeof fileSize !== "number" || fileSize <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid file size",
      });
    }

    if (fileSize > MAX_FILE_SIZE) {
      return res.status(400).json({
        success: false,
        message: "PDF file must be 25 MB or smaller",
      });
    }

    /*
     * --------------------------------------------------------
     * CREATE SIGNED UPLOAD URL
     * --------------------------------------------------------
     */

    const upload = await createCourseMaterialUploadUrl(fileName, adminId);

    return res.status(200).json({
      success: true,
      upload,
    });
  } catch (error) {
    console.error("Create upload URL error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to create upload URL";

    return res.status(500).json({
      success: false,
      message,
    });
  }
}

/*
 * ============================================================
 * COMPLETE UPLOAD
 * ============================================================
 *
 * ADMIN ONLY
 *
 * Called after the browser successfully uploads
 * the PDF directly to Supabase Storage.
 *
 * This saves the metadata in PostgreSQL.
 *
 * ============================================================
 */

export async function completeUpload(req: AuthRequest, res: Response) {
  try {
    const adminId = req.admin?.adminId;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { title, description, fileName, storagePath } = req.body;

    /*
     * --------------------------------------------------------
     * TITLE
     * --------------------------------------------------------
     */

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Title is required",
      });
    }

    /*
     * --------------------------------------------------------
     * FILE NAME
     * --------------------------------------------------------
     */

    if (!fileName || typeof fileName !== "string") {
      return res.status(400).json({
        success: false,
        message: "File name is required",
      });
    }

    /*
     * --------------------------------------------------------
     * STORAGE PATH
     * --------------------------------------------------------
     */

    if (!storagePath || typeof storagePath !== "string") {
      return res.status(400).json({
        success: false,
        message: "Storage path is required",
      });
    }

    /*
     * --------------------------------------------------------
     * COMPLETE UPLOAD
     * --------------------------------------------------------
     */

    const material = await completeCourseMaterialUpload(
      title.trim(),
      typeof description === "string" ? description.trim() : undefined,
      fileName,
      storagePath,
      adminId,
    );

    return res.status(201).json({
      success: true,
      message: "Course material uploaded successfully",
      material,
    });
  } catch (error) {
    console.error("Complete upload error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to save course material";

    return res.status(500).json({
      success: false,
      message,
    });
  }
}

/*
 * ============================================================
 * LIST COURSE MATERIALS
 * ============================================================
 */

export async function listMaterials(_req: AuthRequest, res: Response) {
  try {
    const materials = await getCourseMaterials();

    return res.status(200).json({
      success: true,
      materials,
    });
  } catch (error) {
    console.error("List materials error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve course materials",
    });
  }
}

/*
 * ============================================================
 * GET SINGLE MATERIAL
 * ============================================================
 */

export async function getMaterial(req: AuthRequest, res: Response) {
  try {
    const id = String(req.params.id);

    const material = await getCourseMaterialById(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Course material not found",
      });
    }

    return res.status(200).json({
      success: true,
      material,
    });
  } catch (error) {
    console.error("Get material error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve course material",
    });
  }
}

/*
 * ============================================================
 * DELETE COURSE MATERIAL
 * ============================================================
 *
 * ADMIN ONLY
 * ============================================================
 */

export async function deleteMaterial(req: AuthRequest, res: Response) {
  try {
    const id = String(req.params.id);

    await deleteCourseMaterial(id);

    return res.status(200).json({
      success: true,
      message: "Course material deleted successfully",
    });
  } catch (error) {
    console.error("Delete material error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to delete course material";

    if (message === "Course material not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
}

/*
 * ============================================================
 * VIEW COURSE MATERIAL PDF
 * ============================================================
 *
 * USER ONLY
 *
 * The PDF remains inside the private Supabase bucket.
 *
 * The backend downloads it using the server's
 * Supabase credentials and sends the bytes to
 * the authenticated user.
 *
 * ============================================================
 */

export async function viewMaterial(req: AuthRequest, res: Response) {
  try {
    /*
     * --------------------------------------------------------
     * AUTHENTICATION CHECK
     * --------------------------------------------------------
     */

    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    /*
     * --------------------------------------------------------
     * MATERIAL ID
     * --------------------------------------------------------
     */

    const id = String(req.params.id);

    /*
     * --------------------------------------------------------
     * GET PDF
     * --------------------------------------------------------
     */

    const { file, fileName } = await getCourseMaterialFile(id);

    /*
     * --------------------------------------------------------
     * CONVERT BLOB → BUFFER
     * --------------------------------------------------------
     */

    const arrayBuffer = await file.arrayBuffer();

    const buffer = Buffer.from(arrayBuffer);

    /*
     * --------------------------------------------------------
     * RESPONSE HEADERS
     * --------------------------------------------------------
     */

    res.setHeader("Content-Type", "application/pdf");

    /*
     * Display inline.
     *
     * Do NOT use attachment.
     */

    const safeFileName = fileName
      .replace(/["\r\n]/g, "")
      .replace(/[\\/]/g, "_");

    res.setHeader("Content-Disposition", `inline; filename="${safeFileName}"`);

    /*
     * Prevent browser/proxy caching.
     */

    res.setHeader(
      "Cache-Control",
      "private, no-store, no-cache, must-revalidate",
    );

    res.setHeader("Pragma", "no-cache");

    res.setHeader("Expires", "0");

    /*
     * Prevent MIME sniffing.
     */

    res.setHeader("X-Content-Type-Options", "nosniff");

    /*
     * Prevent the response from being embedded
     * by another website.
     */

    res.setHeader("Content-Security-Policy", "frame-ancestors 'self'");

    /*
     * PDF size.
     */

    res.setHeader("Content-Length", buffer.length);

    /*
     * Send PDF.
     */

    return res.send(buffer);
  } catch (error) {
    console.error("View material error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to retrieve PDF";

    if (message === "Course material not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
}
/*
 * ============================================================
 * MOVE MATERIAL UP
 * ============================================================
 *
 * ADMIN ONLY
 * ============================================================
 */

export async function moveMaterialUpController(
  req: AuthRequest,
  res: Response,
) {
  try {
    const id = String(req.params.id);

    const material = await moveMaterialUp(id);

    return res.status(200).json({
      success: true,
      message: "Material moved up successfully",
      material,
    });
  } catch (error) {
    console.error("Move material up error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to move material up";

    if (message === "Course material not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
}

/*
 * ============================================================
 * MOVE MATERIAL DOWN
 * ============================================================
 *
 * ADMIN ONLY
 * ============================================================
 */

export async function moveMaterialDownController(
  req: AuthRequest,
  res: Response,
) {
  try {
    const id = String(req.params.id);

    const material = await moveMaterialDown(id);

    return res.status(200).json({
      success: true,
      message: "Material moved down successfully",
      material,
    });
  } catch (error) {
    console.error("Move material down error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to move material down";

    if (message === "Course material not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
}
/*
 * ============================================================
 * ADD MATERIAL LINK
 * ============================================================
 *
 * ADMIN ONLY
 * ============================================================
 */

/*
 * ============================================================
 * UPDATE MATERIAL LINK
 * ============================================================
 *
 * ADMIN ONLY
 * ============================================================
 */

/*
 * ============================================================
 * DELETE MATERIAL LINK
 * ============================================================
 *
 * ADMIN ONLY
 * ============================================================
 */

/*
 * ============================================================
 * VIEW COURSE MATERIAL PDF - ADMIN
 * ============================================================
 *
 * ADMIN ONLY
 *
 * Used by the admin material management page.
 *
 * The PDF remains inside the private Supabase bucket.
 * ============================================================
 */

export async function viewMaterialAdmin(req: AuthRequest, res: Response) {
  try {
    /*
     * --------------------------------------------------------
     * ADMIN AUTHENTICATION CHECK
     * --------------------------------------------------------
     */

    const adminId = req.admin?.adminId;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    /*
     * --------------------------------------------------------
     * MATERIAL ID
     * --------------------------------------------------------
     */

    const id = String(req.params.id);

    /*
     * --------------------------------------------------------
     * GET PDF
     * --------------------------------------------------------
     */

    const { file, fileName } = await getCourseMaterialFile(id);

    /*
     * --------------------------------------------------------
     * CONVERT BLOB → BUFFER
     * --------------------------------------------------------
     */

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    /*
     * --------------------------------------------------------
     * RESPONSE HEADERS
     * --------------------------------------------------------
     */

    res.setHeader("Content-Type", "application/pdf");

    const safeFileName = fileName
      .replace(/["\r\n]/g, "")
      .replace(/[\\/]/g, "_");

    res.setHeader("Content-Disposition", `inline; filename="${safeFileName}"`);

    res.setHeader(
      "Cache-Control",
      "private, no-store, no-cache, must-revalidate",
    );

    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");

    res.setHeader("X-Content-Type-Options", "nosniff");

    res.setHeader("Content-Security-Policy", "frame-ancestors 'self'");

    res.setHeader("Content-Length", buffer.length);

    return res.send(buffer);
  } catch (error) {
    console.error("Admin view material error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to retrieve PDF";

    if (message === "Course material not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
}
