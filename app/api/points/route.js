import User from "@/models/User";
import PointsTransaction from "@/models/PointsTransaction";
import { handler } from "@/lib/handler";
import { requireUser } from "@/lib/auth";
import { expireUserPoints } from "@/lib/points";

export const GET = handler(async () => {
  const session = await requireUser("customer");
  await expireUserPoints(session.id);

  const user = await User.findById(session.id).lean();
  const in7Days = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const [expiringRows, history] = await Promise.all([
    PointsTransaction.find({
      userId: session.id,
      type: "earn",
      remainingPoints: { $gt: 0 },
      expiresAt: { $lte: in7Days },
    })
      .sort({ expiresAt: 1 })
      .lean(),
    PointsTransaction.find({ userId: session.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
  ]);

  const expiringSoon = expiringRows.reduce((sum, r) => sum + r.remainingPoints, 0);
  const nextExpiry = expiringRows.length ? expiringRows[0].expiresAt : null;

  return Response.json({
    balance: user.pointsBalance,
    totalEarned: user.totalEarned,
    expiringSoon,
    nextExpiry,
    history,
  });
});
