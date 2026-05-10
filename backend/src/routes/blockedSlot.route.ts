import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  listBlockedSlots,
  toggleBlockedSlot,
} from "../controllers/blockedSlot.controller";

const router = Router();

router.use(requireAuth);

router.get("/", listBlockedSlots);
router.post("/toggle", toggleBlockedSlot);

export default router;
