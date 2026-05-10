import { Schema, model, Document } from "mongoose";

export type PatientStatus = "pending" | "active";

export interface IPatient extends Document {
  clerkId: string;
  name: string;
  email: string;
  phone?: string;
  familyDoctorClerkId?: string;
  status: PatientStatus;
  createdAt: Date;
  updatedAt: Date;
}

const patientSchema = new Schema<IPatient>(
  {
    clerkId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    familyDoctorClerkId: { type: String },
    status: {
      type: String,
      enum: ["pending", "active"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export default model<IPatient>("Patient", patientSchema);
