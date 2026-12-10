import { randomBytes } from "crypto";
import Settings from "@/models/Settings";
import User from "@/models/User";
import PointsTransaction from "@/models/PointsTransaction";
import Reward from "@/models/Reward";
import Coupon from "@/models/Coupon";
import { ApiError } from "./handler";
import { withTransaction } from "./db";

const DAY_MS = 24 * 60 * 60 * 1000;

// The settings document always exists: it is created on first read.
export async function getSettings() {
  return Settings.findOneAndUpdate(
    { key: "main" },
    { $setOnInsert: { spendPerPoint: 10, expiryDays: 30, couponValidDays: 30 } },
    { upsert: true, returnDocument: "after", lean: true }
  );
}

// Adds an earn row (with expiry) and bumps the user's balance and total.
// Callers pass a session so this joins their transaction.
export async function addPoints({ userId, points, orderId, description }, session, settings) {
  if (points <= 0) return;
  const expiresAt = new Date(Date.now() + settings.expiryDays * DAY_MS);
  await PointsTransaction.create(
    [
      {
        userId,
        type: "earn",
        points,
        remainingPoints: points,
        expiresAt,
        orderId,
        description,
      },
    ],
    { session }
  );
  await User.updateOne(
    { _id: userId },
    { $inc: { pointsBalance: points, totalEarned: points } },
    { session }
  );
}

// Expires every unspent earn row of one user whose expiry date has passed.
// Each row is expired in its own transaction with an atomic guard, so two
// concurrent runs can never expire the same points twice.
export async function expireUserPoints(userId) {
  const rows = await PointsTransaction.find({
    userId,
    type: "earn",
    remainingPoints: { $gt: 0 },
    expiresAt: { $lte: new Date() },
  })
    .select("_id remainingPoints")
    .lean();

  for (const row of rows) {
    await withTransaction(async (session) => {
      // new:false returns the OLD document; null means someone else got here first.
      const old = await PointsTransaction.findOneAndUpdate(
        { _id: row._id, remainingPoints: { $gt: 0 } },
        { $set: { remainingPoints: 0 } },
        { returnDocument: "before", session }
      );
      if (!old) return;
      await User.updateOne(
        { _id: userId },
        { $inc: { pointsBalance: -old.remainingPoints } },
        { session }
      );
      await PointsTransaction.create(
        [
          {
            userId,
            type: "expire",
            points: -old.remainingPoints,
            description: "Points expired",
          },
        ],
        { session }
      );
    });
  }
}

// Expires points for every affected user. Returns how many users were processed.
export async function expireAllPoints() {
  const userIds = await PointsTransaction.distinct("userId", {
    type: "earn",
    remainingPoints: { $gt: 0 },
    expiresAt: { $lte: new Date() },
  });
  for (const id of userIds) {
    await expireUserPoints(id);
  }
  return userIds.length;
}

// Redeems a reward for a coupon. The balance check and deduction are one
// atomic update, so two simultaneous requests cannot both succeed.
export async function redeemReward(userId, rewardId) {
  // Expire first so the customer never spends points that are already gone.
  await expireUserPoints(userId);
  const reward = await Reward.findOne({ _id: rewardId, isActive: true }).lean();
  if (!reward) throw new ApiError(404, "This reward is not available");
  const settings = await getSettings();

  return withTransaction(async (session) => {
    const user = await User.findOneAndUpdate(
      { _id: userId, pointsBalance: { $gte: reward.pointsCost } },
      { $inc: { pointsBalance: -reward.pointsCost } },
      { returnDocument: "after", session }
    );
    if (!user) throw new ApiError(400, "Not enough points");

    // FIFO: spend the soonest-expiring points first so they are used before they expire.
    let toSpend = reward.pointsCost;
    const rows = await PointsTransaction.find({
      userId,
      type: "earn",
      remainingPoints: { $gt: 0 },
    })
      .sort({ expiresAt: 1 })
      .session(session)
      .lean();
    for (const row of rows) {
      if (toSpend <= 0) break;
      const take = Math.min(row.remainingPoints, toSpend);
      await PointsTransaction.updateOne(
        { _id: row._id },
        { $inc: { remainingPoints: -take } },
        { session }
      );
      toSpend -= take;
    }

    const code = "RH-" + randomBytes(5).toString("hex").toUpperCase();
    const [coupon] = await Coupon.create(
      [
        {
          code,
          userId,
          rewardId: reward._id,
          title: reward.title,
          discountType: reward.discountType,
          discountValue: reward.discountValue,
          expiresAt: new Date(Date.now() + settings.couponValidDays * DAY_MS),
        },
      ],
      { session }
    );

    await PointsTransaction.create(
      [
        {
          userId,
          type: "redeem",
          points: -reward.pointsCost,
          description: `Redeemed: ${reward.title}`,
        },
      ],
      { session }
    );

    return { coupon, balance: user.pointsBalance };
  });
}
