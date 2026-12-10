import Reward from "@/models/Reward";
import { handler } from "@/lib/handler";

export const GET = handler(async () => {
  const rewards = await Reward.find({ isActive: true })
    .sort({ pointsCost: 1 })
    .lean();
  return Response.json({ rewards });
});
