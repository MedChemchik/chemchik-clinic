import { Request, Response } from "express";
import Doctor from "../models/doctor.model";
import Patient from "../models/patient.model";
import { createAccount, readText } from "../utils/createAccount";

export const registerDoctor = async (
  req: Request,
  res: Response
): Promise<void> => {
  const specialty = readText(req.body, "specialty");
  const bio = readText(req.body, "bio");

  await createAccount(
    res,
    req.body,
    { role: "doctor", ...(specialty ? { specialty } : {}) },
    (account) => Doctor.create({ ...account, specialty, bio, status: "active" })
  );
};

export const registerPatient = async (
  req: Request,
  res: Response
): Promise<void> => {
  const phone = readText(req.body, "phone");
  const familyDoctorClerkId = readText(req.body, "familyDoctorClerkId");

  if (familyDoctorClerkId) {
    try {
      if (!(await Doctor.exists({ clerkId: familyDoctorClerkId }))) {
        res.status(400).json({ message: "Family doctor not found" });
        return;
      }
    } catch (error) {
      res.status(500).json({ message: "Server error" });
      return;
    }
  }

  await createAccount(
    res,
    req.body,
    {
      role: "patient",
      ...(familyDoctorClerkId ? { familyDoctorClerkId } : {}),
    },
    (account) =>
      Patient.create({
        ...account,
        phone,
        familyDoctorClerkId,
        status: "active",
      })
  );
};
