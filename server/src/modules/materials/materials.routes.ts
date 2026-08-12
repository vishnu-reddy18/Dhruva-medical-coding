import { Router } from "express";

import {
  authenticateAdmin,
  authenticateUser,
} from "../../middleware/auth.middleware";

import {
  createUploadUrl,
  completeUpload,
  listMaterials,
  getMaterial,
  deleteMaterial,
  viewMaterial,
} from "./materials.controller";

const router = Router();

/*
 * ============================================================
 * ADMIN
 * ============================================================
 */

/*
 * Step 1:
 * Create temporary signed upload URL.
 */
router.post("/upload-url", authenticateAdmin, createUploadUrl);

/*
 * Step 2:
 * Save material metadata after successful upload.
 */
router.post("/complete", authenticateAdmin, completeUpload);

/*
 * ============================================================
 * AUTHENTICATED USERS
 * ============================================================
 */

/*
 * Get available course materials.
 */
router.get("/", authenticateUser, listMaterials);

/*
 * ============================================================
 * ADMIN
 * ============================================================
 */

/*
 * Admin material list.
 *
 * IMPORTANT:
 * This route must come BEFORE /:id.
 */
router.get("/admin", authenticateAdmin, listMaterials);

/*
 * ============================================================
 * PDF VIEWING
 * ============================================================
 */

/*
 * User opens the actual PDF.
 *
 * The PDF is retrieved by the backend from
 * private Supabase Storage.
 */
router.get("/:id/view", authenticateUser, viewMaterial);

/*
 * Get material metadata.
 *
 * IMPORTANT:
 * This is also protected.
 */
router.get("/:id", authenticateUser, getMaterial);

/*
 * ============================================================
 * ADMIN DELETE
 * ============================================================
 */

router.delete("/:id", authenticateAdmin, deleteMaterial);

export default router;
