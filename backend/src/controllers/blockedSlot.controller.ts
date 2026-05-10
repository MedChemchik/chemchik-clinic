import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import BlockedSlot from "../models/blockedSlot.model";
import Doctor from "../models/doctor.model";

export const listBlockedSlots = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    let doctorClerkId: string | undefined;
    if (req.user.role === "doctor") {
      doctorClerkId = req.user.clerkId;
    } else {
      const firstDoctor = await Doctor.findOne().sort({ createdAt: 1 });
      doctorClerkId = firstDoctor?.clerkId;
    }
    if (!doctorClerkId) {
      res.json([]);
      return;
    }

    const slots = await BlockedSlot.find({ doctorClerkId }).sort({
      date: 1,
      time: 1,
    });
    res.json(slots);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const toggleBlockedSlot = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  if (req.user.role !== "doctor") {
    res.status(403).json({ message: "Only doctors can manage blocked slots" });
    return;
  }

  const { date, time } = req.body ?? {};
  if (!date || !time) {
    res.status(400).json({ message: "date and time are required" });
    return;
  }

  try {
    const existing = await BlockedSlot.findOneAndDelete({
      doctorClerkId: req.user.clerkId,
      date,
      time,
    });

    if (existing) {
      res.json({ blocked: false });
      return;
    }

    await BlockedSlot.create({
      doctorClerkId: req.user.clerkId,
      date,
      time,
    });
    res.status(201).json({ blocked: true });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
