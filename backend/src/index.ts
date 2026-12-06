import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { clerkMiddleware } from "@clerk/express";

import connectDB from "./config/db";
import registerRoutes from "./routes/register.route";
import meRoutes from "./routes/me.route";
import doctorRoutes from "./routes/doctor.route";
import patientRoutes from "./routes/patient.route";
import appointmentRoutes from "./routes/appointment.route";
import blockedSlotRoutes from "./routes/blockedSlot.route";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    credentials: true,
  })
);
app.use(express.json());
app.use(clerkMiddleware());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/register", registerRoutes);
app.use("/api/me", meRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/blocked-slots", blockedSlotRoutes);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
