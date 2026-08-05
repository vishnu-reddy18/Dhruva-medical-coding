import { Router } from "express";
import { authenticateAdmin } from "../../middleware/auth.middleware";
import { getDashboardStatsController } from "./dashboard.controller";

const router = Router();

router.get("/stats", authenticateAdmin, getDashboardStatsController);

export default router;
