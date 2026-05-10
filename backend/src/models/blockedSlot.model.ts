import { Schema, model, Document } from "mongoose";

export interface IBlockedSlot extends Document {
  doctorClerkId: string;
  date: string;
  time: string;
  createdAt: Date;
  updatedAt: Date;
}

const blockedSlotSchema = new Schema<IBlockedSlot>(
  {
    doctorClerkId: { type: String, required: true, index: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
  },
  { timestamps: true }
);

blockedSlotSchema.index(
  { doctorClerkId: 1, date: 1, time: 1 },
  { unique: true }
);

export default model<IBlockedSlot>("BlockedSlot", blockedSlotSchema);
