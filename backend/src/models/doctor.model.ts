import { Schema, model, Document } from "mongoose";

export type DoctorStatus = "pending" | "active";

export interface IDoctor extends Document {
  clerkId: string;
  name: string;
  email: string;
  specialty: string;
  bio: string;
  avatarUrl?: string;
  status: DoctorStatus;
  createdAt: Date;
  updatedAt: Date;
}

const doctorSchema = new Schema<IDoctor>(
  {
    clerkId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    specialty: { type: String, default: "General Practitioner" },
    bio: { type: String, default: "" },
    avatarUrl: { type: String },
    status: {
      type: String,
      enum: ["pending", "active"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export default model<IDoctor>("Doctor", doctorSchema);
