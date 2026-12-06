import { Router } from "express";
import {
  registerDoctor,
  registerPatient,
} from "../controllers/register.controller";

const router = Router();

// Public: users create their own account
router.post("/doctor", registerDoctor);
router.post("/patient", registerPatient);

export default router;
