import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    rewardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Reward",
      required: true,
    },
    // Copied from the reward at redeem time so the coupon stays valid
    // even if the reward is later edited or deactivated.
    title: String,
    discountType: { type: String, enum: ["flat", "percent"] },
    discountValue: Number,
    status: { type: String, enum: ["active", "used"], default: "active" },
    expiresAt: { type: Date, required: true },
    usedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.models.Coupon || mongoose.model("Coupon", couponSchema);
