import { Router } from "express";
import { adminLogin } from "./admin.controller";
import { authenticateAdmin } from "../../middleware/auth.middleware";

const router = Router();

router.post("/login", adminLogin);

router.get("/profile", authenticateAdmin, (req, res) => {
  res.json({
    success: true,
    message: "Authenticated",
  });
});

export default router;
