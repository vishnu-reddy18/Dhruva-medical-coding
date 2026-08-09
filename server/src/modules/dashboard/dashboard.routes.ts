import { Router } from "express";

import { authenticateAdmin } from "../../middleware/auth.middleware";

import {
  getDashboardStatsController,
  recentLogins,
  allLoginHistory,
} from "./dashboard.controller";

const router = Router();

router.get("/stats", authenticateAdmin, getDashboardStatsController);

router.get("/recent-logins", authenticateAdmin, recentLogins);

router.get("/login-history", authenticateAdmin, allLoginHistory);

export default router;
