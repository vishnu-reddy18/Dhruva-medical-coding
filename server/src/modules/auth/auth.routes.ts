import { Router } from "express";
import { userLogin, userChangePassword } from "./auth.controller";

import { authenticateUser } from "../../middleware/auth.middleware";

const router = Router();

router.post("/login", userLogin);

router.post("/change-password", authenticateUser, userChangePassword);

export default router;
