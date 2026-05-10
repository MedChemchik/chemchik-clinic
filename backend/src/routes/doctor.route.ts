import { Router } from "express";
import { listDoctors } from "../controllers/doctor.controller";

const router = Router();

router.get("/", listDoctors);

export default router;
