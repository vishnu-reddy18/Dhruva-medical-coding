import { Response } from "express";

import { AuthRequest } from "../../middleware/auth.middleware";

import {
  getResourceLinks,
  getResourceLinkById,
  createResourceLink,
  updateResourceLink,
  deleteResourceLink,
  moveResourceLinkUp,
  moveResourceLinkDown,
} from "./resource-links.service";

/*
 * ============================================================
 * LIST RESOURCE LINKS
 * ============================================================
 *
 * AUTHENTICATED USERS + ADMIN
 * ============================================================
 */

export async function listResourceLinks(_req: AuthRequest, res: Response) {
  try {
    const links = await getResourceLinks();

    return res.status(200).json({
      success: true,
      links,
    });
  } catch (error) {
    console.error("List resource links error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve resource links",
    });
  }
}

/*
 * ============================================================
 * GET ONE RESOURCE LINK
 * ============================================================
 */

export async function getResourceLink(req: AuthRequest, res: Response) {
  try {
    const id = String(req.params.id);

    const link = await getResourceLinkById(id);

    if (!link) {
      return res.status(404).json({
        success: false,
        message: "Resource link not found",
      });
    }

    return res.status(200).json({
      success: true,
      link,
    });
  } catch (error) {
    console.error("Get resource link error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve resource link",
    });
  }
}

/*
 * ============================================================
 * CREATE RESOURCE LINK
 * ============================================================
 *
 * ADMIN ONLY
 * ============================================================
 */

export async function createResourceLinkController(
  req: AuthRequest,
  res: Response,
) {
  try {
    const { title, url } = req.body;

    /*
     * --------------------------------------------------------
     * TITLE
     * --------------------------------------------------------
     */

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Link title is required",
      });
    }

    /*
     * --------------------------------------------------------
     * URL
     * --------------------------------------------------------
     */

    if (!url || typeof url !== "string" || url.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Link URL is required",
      });
    }

    /*
     * --------------------------------------------------------
     * CREATE
     * --------------------------------------------------------
     */

    const link = await createResourceLink(title.trim(), url.trim());

    return res.status(201).json({
      success: true,
      message: "Resource link added successfully",
      link,
    });
  } catch (error) {
    console.error("Create resource link error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create resource link",
    });
  }
}

/*
 * ============================================================
 * UPDATE RESOURCE LINK
 * ============================================================
 *
 * ADMIN ONLY
 * ============================================================
 */

export async function updateResourceLinkController(
  req: AuthRequest,
  res: Response,
) {
  try {
    const id = String(req.params.id);

    const { title, url } = req.body;

    /*
     * --------------------------------------------------------
     * TITLE
     * --------------------------------------------------------
     */

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Link title is required",
      });
    }

    /*
     * --------------------------------------------------------
     * URL
     * --------------------------------------------------------
     */

    if (!url || typeof url !== "string" || url.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Link URL is required",
      });
    }

    /*
     * --------------------------------------------------------
     * UPDATE
     * --------------------------------------------------------
     */

    const link = await updateResourceLink(id, title.trim(), url.trim());

    return res.status(200).json({
      success: true,
      message: "Resource link updated successfully",
      link,
    });
  } catch (error) {
    console.error("Update resource link error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to update resource link";

    if (message === "Resource link not found") {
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
 * DELETE RESOURCE LINK
 * ============================================================
 *
 * ADMIN ONLY
 * ============================================================
 */

export async function deleteResourceLinkController(
  req: AuthRequest,
  res: Response,
) {
  try {
    const id = String(req.params.id);

    await deleteResourceLink(id);

    return res.status(200).json({
      success: true,
      message: "Resource link deleted successfully",
    });
  } catch (error) {
    console.error("Delete resource link error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to delete resource link";

    if (message === "Resource link not found") {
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
 * MOVE RESOURCE LINK UP
 * ============================================================
 *
 * ADMIN ONLY
 * ============================================================
 */

export async function moveResourceLinkUpController(
  req: AuthRequest,
  res: Response,
) {
  try {
    const id = String(req.params.id);

    const link = await moveResourceLinkUp(id);

    return res.status(200).json({
      success: true,
      message: "Resource link moved up successfully",
      link,
    });
  } catch (error) {
    console.error("Move resource link up error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to move resource link up";

    if (message === "Resource link not found") {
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
 * MOVE RESOURCE LINK DOWN
 * ============================================================
 *
 * ADMIN ONLY
 * ============================================================
 */

export async function moveResourceLinkDownController(
  req: AuthRequest,
  res: Response,
) {
  try {
    const id = String(req.params.id);

    const link = await moveResourceLinkDown(id);

    return res.status(200).json({
      success: true,
      message: "Resource link moved down successfully",
      link,
    });
  } catch (error) {
    console.error("Move resource link down error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to move resource link down";

    if (message === "Resource link not found") {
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
