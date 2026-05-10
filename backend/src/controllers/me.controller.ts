import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import Doctor from "../models/doctor.model";
import Patient from "../models/patient.model";

export const getMe = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const { clerkId, role, name, email } = req.user;

  try {
    if (role === "doctor") {
      const doctor = await Doctor.findOneAndUpdate(
        { clerkId },
        { $set: { name, email }, $setOnInsert: { clerkId } },
        { new: true, upsert: true }
      );
      res.json({ role, profile: doctor });
      return;
    }

    const patient = await Patient.findOneAndUpdate(
      { clerkId },
      { $set: { name, email }, $setOnInsert: { clerkId } },
      { new: true, upsert: true }
    );
    res.json({ role, profile: patient });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const activateAccount = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const { clerkId, role, name, email, specialty, familyDoctorClerkId } =
    req.user;

  try {
    if (role === "doctor") {
      const doctor = await Doctor.findOneAndUpdate(
        { clerkId },
        {
          $set: {
            name,
            email,
            status: "active",
            ...(specialty ? { specialty } : {}),
          },
          $setOnInsert: { clerkId },
        },
        { new: true, upsert: true }
      );
      res.status(201).json({ role, profile: doctor });
      return;
    }

    const patient = await Patient.findOneAndUpdate(
      { clerkId },
      {
        $set: {
          name,
          email,
          status: "active",
          ...(familyDoctorClerkId ? { familyDoctorClerkId } : {}),
        },
        $setOnInsert: { clerkId },
      },
      { new: true, upsert: true }
    );
    res.status(201).json({ role, profile: patient });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
