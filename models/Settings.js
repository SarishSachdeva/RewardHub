import mongoose from "mongoose";

// Single-document settings store; the document with key "main" is the one.
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    spendPerPoint: { type: Number, default: 10, min: 1 },
    expiryDays: { type: Number, default: 30, min: 1 },
    couponValidDays: { type: Number, default: 30, min: 1 },
  },
  { timestamps: true }
);

export default mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
