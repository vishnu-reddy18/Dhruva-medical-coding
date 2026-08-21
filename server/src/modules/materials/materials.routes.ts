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
  viewMaterialAdmin,
  moveMaterialUpController,
  moveMaterialDownController,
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
 * ADMIN MATERIAL LIST
 * ============================================================
 *
 * IMPORTANT:
 * This route must come BEFORE /:id.
 */
router.get("/admin", authenticateAdmin, listMaterials);

/*
 * ============================================================
 * ADMIN MATERIAL ORDER
 * ============================================================
 */

/*
 * Move material one position upward.
 */
router.patch("/:id/order/up", authenticateAdmin, moveMaterialUpController);

/*
 * Move material one position downward.
 */
router.patch("/:id/order/down", authenticateAdmin, moveMaterialDownController);

/*
 * ============================================================
 * ADMIN PDF VIEW
 * ============================================================
 */

router.get("/:id/admin-view", authenticateAdmin, viewMaterialAdmin);

/*
 * ============================================================
 * USER PDF VIEW
 * ============================================================
 *
 * The PDF is retrieved by the backend from
 * private Supabase Storage.
 */
router.get("/:id/view", authenticateUser, viewMaterial);

/*
 * ============================================================
 * GET SINGLE MATERIAL
 * ============================================================
 *
 * IMPORTANT:
 * This route must remain AFTER the more specific
 * routes above.
 */
router.get("/:id", authenticateUser, getMaterial);

/*
 * ============================================================
 * ADMIN DELETE
 * ============================================================
 */

router.delete("/:id", authenticateAdmin, deleteMaterial);

export default router;
