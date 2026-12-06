import { Response } from "express";
import { isValidObjectId } from "mongoose";
import { AuthenticatedRequest } from "../middleware/auth";
import Appointment, { AppointmentStatus } from "../models/appointment.model";
import BlockedSlot from "../models/blockedSlot.model";
import Doctor from "../models/doctor.model";

const VALID_STATUSES: AppointmentStatus[] = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
];

export const listAppointments = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const filter =
      req.user.role === "doctor"
        ? { doctorClerkId: req.user.clerkId }
        : { patientClerkId: req.user.clerkId };
    const appointments = await Appointment.find(filter).sort({
      date: 1,
      time: 1,
    });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const createAppointment = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  if (req.user.role !== "patient") {
    res.status(403).json({ message: "Only patients can book appointments" });
    return;
  }

  const { doctorClerkId, date, time, reason } = req.body ?? {};
  if (!date || !time) {
    res.status(400).json({ message: "date and time are required" });
    return;
  }

  try {
    let resolvedDoctorClerkId: string | undefined = doctorClerkId;
    if (!resolvedDoctorClerkId) {
      const firstDoctor = await Doctor.findOne().sort({ createdAt: 1 });
      if (!firstDoctor) {
        res.status(400).json({ message: "No doctor available" });
        return;
      }
      resolvedDoctorClerkId = firstDoctor.clerkId;
    }

    const isBlocked = await BlockedSlot.exists({
      doctorClerkId: resolvedDoctorClerkId,
      date,
      time,
    });
    if (isBlocked) {
      res.status(409).json({ message: "Slot is blocked" });
      return;
    }

    const appointment = await Appointment.create({
      patientClerkId: req.user.clerkId,
      doctorClerkId: resolvedDoctorClerkId,
      patientName: req.user.name,
      patientEmail: req.user.email,
      date,
      time,
      reason: typeof reason === "string" && reason.trim() ? reason.trim() : "—",
      status: "pending",
    });

    res.status(201).json(appointment);
  } catch (error: any) {
    if (error?.code === 11000) {
      res.status(409).json({ message: "Slot already booked" });
      return;
    }
    res.status(400).json({ message: "Invalid data" });
  }
};

export const updateAppointmentStatus = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const { id } = req.params;
  const { status } = req.body ?? {};

  if (!VALID_STATUSES.includes(status)) {
    res.status(400).json({ message: "Invalid status" });
    return;
  }
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid appointment id" });
    return;
  }

  try {
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      res.status(404).json({ message: "Appointment not found" });
      return;
    }

    if (req.user.role === "patient") {
      if (appointment.patientClerkId !== req.user.clerkId) {
        res.status(403).json({ message: "Forbidden" });
        return;
      }
      if (status !== "cancelled") {
        res.status(403).json({ message: "Patients can only cancel" });
        return;
      }
    } else if (req.user.role === "doctor") {
      if (appointment.doctorClerkId !== req.user.clerkId) {
        res.status(403).json({ message: "Forbidden" });
        return;
      }
    }

    appointment.status = status;
    await appointment.save();
    res.json(appointment);
  } catch (error: any) {
    // Reactivating a cancelled appointment whose slot has since been rebooked
    if (error?.code === 11000) {
      res.status(409).json({ message: "Slot already booked" });
      return;
    }
    res.status(500).json({ message: "Server error" });
  }
};
