import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { activateAccount, getMe } from "../controllers/me.controller";

const router = Router();

router.get("/", requireAuth, getMe);
router.post("/activate", requireAuth, activateAccount);

export default router;
