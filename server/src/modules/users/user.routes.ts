import { Router } from "express";
import { createUserController } from "./user.controller";
import { authenticateAdmin } from "../../middleware/auth.middleware";

const router = Router();

router.post("/", authenticateAdmin, createUserController);

export default router;
