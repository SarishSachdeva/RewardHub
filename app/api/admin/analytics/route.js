import User from "@/models/User";
import PointsTransaction from "@/models/PointsTransaction";
import Coupon from "@/models/Coupon";
import Order from "@/models/Order";
import { handler } from "@/lib/handler";
import { requireUser } from "@/lib/auth";
import { expireAllPoints } from "@/lib/points";

export const GET = handler(async () => {
  await requireUser("admin");
  // Expire first so the numbers below reflect reality, not stale points.
  await expireAllPoints();

  const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

  const [
    customers,
    byType,
    daily,
    topCustomers,
    topRewards,
    orderStats,
    activePoints,
  ] = await Promise.all([
    User.countDocuments({ role: "customer" }),
    PointsTransaction.aggregate([
      { $group: { _id: "$type", total: { $sum: "$points" } } },
    ]),
    PointsTransaction.aggregate([
      {
        $match: {
          type: { $in: ["earn", "redeem"] },
          createdAt: { $gte: fourteenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            type: "$type",
          },
          total: { $sum: { $abs: "$points" } },
        },
      },
    ]),
    User.aggregate([
      { $match: { role: "customer" } },
      { $sort: { totalEarned: -1 } },
      { $limit: 5 },
      { $project: { name: 1, email: 1, totalEarned: 1, pointsBalance: 1 } },
    ]),
    Coupon.aggregate([
      { $group: { _id: "$rewardId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "rewards",
          localField: "_id",
          foreignField: "_id",
          as: "reward",
        },
      },
      { $unwind: "$reward" },
      { $project: { title: "$reward.title", count: 1 } },
    ]),
    Order.aggregate([
      { $group: { _id: null, revenue: { $sum: "$total" }, orders: { $sum: 1 } } },
    ]),
    User.aggregate([
      { $match: { role: "customer" } },
      { $group: { _id: null, total: { $sum: "$pointsBalance" } } },
    ]),
  ]);

  const totals = { earn: 0, redeem: 0, expire: 0 };
  for (const row of byType) totals[row._id] = row.total;

  const issued = totals.earn;
  const redeemed = Math.abs(totals.redeem);
  const expired = Math.abs(totals.expire);
  const redemptionRate = issued > 0 ? Math.round((redeemed / issued) * 100) : 0;

  // Build the 14-day series in JS so days with no activity appear as 0.
  const byDay = {};
  for (const row of daily) {
    byDay[`${row._id.day}-${row._id.type}`] = row.total;
  }
  const series = [];
  for (let i = 13; i >= 0; i--) {
    const day = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    series.push({
      day,
      issued: byDay[`${day}-earn`] || 0,
      redeemed: byDay[`${day}-redeem`] || 0,
    });
  }

  return Response.json({
    stats: {
      customers,
      issued,
      redeemed,
      expired,
      active: activePoints[0]?.total || 0,
      redemptionRate,
      revenue: orderStats[0]?.revenue || 0,
      orders: orderStats[0]?.orders || 0,
    },
    series,
    topCustomers,
    topRewards,
  });
});
