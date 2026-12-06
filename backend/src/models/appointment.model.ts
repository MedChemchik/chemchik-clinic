import { Schema, model, Document } from "mongoose";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed";

export interface IAppointment extends Document {
  patientClerkId: string;
  doctorClerkId: string;
  patientName: string;
  patientEmail: string;
  date: string;
  time: string;
  reason: string;
  status: AppointmentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    patientClerkId: { type: String, required: true, index: true },
    doctorClerkId: { type: String, required: true, index: true },
    patientName: { type: String, required: true },
    patientEmail: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    reason: { type: String, default: "—" },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true }
);

// MongoDB does not support $ne in partial indexes, so list the active statuses.
appointmentSchema.index(
  { doctorClerkId: 1, date: 1, time: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["pending", "confirmed", "completed"] },
    },
  }
);

const Appointment = model<IAppointment>("Appointment", appointmentSchema);

// Without the unique index, double bookings are possible, so don't fail silently.
Appointment.on("index", (error) => {
  if (error) console.error("Appointment index creation failed:", error);
});

export default Appointment;
