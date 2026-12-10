import mongoose from "mongoose";

// The ledger is the source of truth for points. Every earn, redeem, and
// expire is one row here; the user's balance is just a cached total.
const pointsTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: { type: String, enum: ["earn", "redeem", "expire"], required: true },
    // Positive for earn, negative for redeem and expire.
    points: { type: Number, required: true },
    // Earn rows only: how many of these points are still unspent.
    remainingPoints: Number,
    // Earn rows only: when the unspent remainder expires.
    expiresAt: Date,
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    description: String,
  },
  { timestamps: true }
);

pointsTransactionSchema.index({ userId: 1, type: 1, expiresAt: 1 });
pointsTransactionSchema.index({ userId: 1, createdAt: -1 });
pointsTransactionSchema.index({ createdAt: 1 });

export default (
  mongoose.models.PointsTransaction ||
  mongoose.model("PointsTransaction", pointsTransactionSchema)
);
