import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth";
import { listPatients } from "../controllers/patient.controller";

const router = Router();

router.get("/", requireAuth, requireRole("doctor"), listPatients);

export default router;
