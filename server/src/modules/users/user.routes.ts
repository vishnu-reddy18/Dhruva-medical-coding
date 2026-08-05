import { Router } from "express";

import {
  createUserController,
  getUsersController,
  getUserByIdController,
  updateUserController,
  resetUserPasswordController,
  activateUserController,
  deactivateUserController,
  deleteUserController,
  getUserLoginHistoryController,
  searchUsersController,
} from "./user.controller";
import { authenticateAdmin } from "../../middleware/auth.middleware";

const router = Router();

router.post("/", authenticateAdmin, createUserController);

router.get("/", authenticateAdmin, getUsersController);

router.get("/search", authenticateAdmin, searchUsersController);

router.get(
  "/:id/login-history",
  authenticateAdmin,
  getUserLoginHistoryController,
);
router.get("/:id", authenticateAdmin, getUserByIdController);

router.put("/:id", authenticateAdmin, updateUserController);

router.put(
  "/:id/reset-password",
  authenticateAdmin,
  resetUserPasswordController,
);

export default router;
router.patch("/:id/activate", authenticateAdmin, activateUserController);

router.patch("/:id/deactivate", authenticateAdmin, deactivateUserController);
router.delete("/:id", authenticateAdmin, deleteUserController);
