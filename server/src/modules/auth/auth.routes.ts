import { Router } from "express";

import {
  userLogin,
  userChangePassword,
  adminLogin,
  adminChangePassword,
} from "./auth.controller";

import {
  authenticateAdmin,
  authenticateUser,
} from "../../middleware/auth.middleware";

const router = Router();

// ---------------- USER ----------------

router.post("/login", userLogin);

router.post("/change-password", authenticateUser, userChangePassword);

// ---------------- ADMIN ----------------

router.post("/admin/login", adminLogin);

router.post("/admin/change-password", authenticateAdmin, adminChangePassword);

export default router;
