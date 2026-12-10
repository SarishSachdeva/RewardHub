import Coupon from "@/models/Coupon";
import { handler } from "@/lib/handler";
import { requireUser } from "@/lib/auth";

export const GET = handler(async () => {
  const session = await requireUser("customer");
  const now = new Date();
  const coupons = await Coupon.find({ userId: session.id })
    .sort({ createdAt: -1 })
    .lean();
  // "expired" is computed on read so we never have to store it.
  const withStatus = coupons.map((c) => ({
    ...c,
    status:
      c.status === "active" && new Date(c.expiresAt) < now ? "expired" : c.status,
  }));
  return Response.json({ coupons: withStatus });
});
