import { Router } from "express";

import {
  createUserController,
  getUsersController,
  getUserByIdController,
  updateUserController,
  resetUserPasswordController,
} from "./user.controller";
import { authenticateAdmin } from "../../middleware/auth.middleware";

const router = Router();

router.post("/", authenticateAdmin, createUserController);

router.get("/", authenticateAdmin, getUsersController);

router.get("/:id", authenticateAdmin, getUserByIdController);

router.put("/:id", authenticateAdmin, updateUserController);

router.put(
  "/:id/reset-password",
  authenticateAdmin,
  resetUserPasswordController,
);

export default router;
