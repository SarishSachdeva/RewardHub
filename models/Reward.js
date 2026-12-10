import mongoose from "mongoose";

const rewardSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"] },
    description: String,
    pointsCost: {
      type: Number,
      required: [true, "Points cost is required"],
      min: [1, "Points cost must be at least 1"],
    },
    discountType: {
      type: String,
      enum: ["flat", "percent"],
      required: [true, "Discount type is required"],
    },
    discountValue: {
      type: Number,
      required: [true, "Discount value is required"],
      min: [1, "Discount value must be at least 1"],
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Reward || mongoose.model("Reward", rewardSchema);
