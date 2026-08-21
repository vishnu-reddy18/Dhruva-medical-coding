import { Router } from "express";

import {
  authenticateAdmin,
  authenticateUserOrAdmin,
} from "../../middleware/auth.middleware";

import {
  listResourceLinks,
  getResourceLink,
  createResourceLinkController,
  updateResourceLinkController,
  deleteResourceLinkController,
  moveResourceLinkUpController,
  moveResourceLinkDownController,
} from "./resource-links.controller";

const router = Router();

/*
 * ============================================================
 * READ
 * ============================================================
 */

router.get("/", authenticateUserOrAdmin, listResourceLinks);

/*
 * ============================================================
 * ADMIN ORDER
 * ============================================================
 */

router.patch("/:id/order/up", authenticateAdmin, moveResourceLinkUpController);

router.patch(
  "/:id/order/down",
  authenticateAdmin,
  moveResourceLinkDownController,
);

/*
 * ============================================================
 * ADMIN CREATE
 * ============================================================
 */

router.post("/", authenticateAdmin, createResourceLinkController);

/*
 * ============================================================
 * ADMIN UPDATE
 * ============================================================
 */

router.patch("/:id", authenticateAdmin, updateResourceLinkController);

/*
 * ============================================================
 * ADMIN DELETE
 * ============================================================
 */

router.delete("/:id", authenticateAdmin, deleteResourceLinkController);

/*
 * ============================================================
 * GET ONE
 * ============================================================
 */

router.get("/:id", authenticateUserOrAdmin, getResourceLink);

export default router;
