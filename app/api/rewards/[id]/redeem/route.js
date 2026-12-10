import { handler } from "@/lib/handler";
import { requireUser } from "@/lib/auth";
import { redeemReward } from "@/lib/points";

export const POST = handler(async (req, { params }) => {
  const session = await requireUser("customer");
  const { id } = await params;
  const { coupon, balance } = await redeemReward(session.id, id);
  return Response.json({ coupon, balance }, { status: 201 });
});
