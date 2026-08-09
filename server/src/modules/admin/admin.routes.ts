import { Router } from "express";
import { adminLogin, dashboardStats } from "./admin.controller";
import { authenticateAdmin } from "../../middleware/auth.middleware";

const router = Router();

router.post("/login", adminLogin);

router.get("/dashboard", authenticateAdmin, dashboardStats);

router.get("/profile", authenticateAdmin, (req, res) => {
  res.json({
    success: true,
    message: "Authenticated",
  });
});

export default router;
