import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import Patient from "../models/patient.model";

export const listPatients = async (
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
