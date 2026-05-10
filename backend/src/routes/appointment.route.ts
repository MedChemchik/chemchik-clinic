import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  createAppointment,
  listAppointments,
  updateAppointmentStatus,
} from "../controllers/appointment.controller";

const router = Router();

router.use(requireAuth);

router.get("/", listAppointments);
router.post("/", createAppointment);
router.patch("/:id/status", updateAppointmentStatus);

export default router;
