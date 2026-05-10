import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import Doctor from "../models/doctor.model";

export const listDoctors = async (
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const doctors = await Doctor.find().sort({ createdAt: 1 });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
