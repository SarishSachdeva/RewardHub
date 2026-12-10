import User from "@/models/User";
import { handler } from "@/lib/handler";
import { requireUser } from "@/lib/auth";

export const GET = handler(async () => {
  await requireUser("admin");
  const customers = await User.find({ role: "customer" })
    .select("name email pointsBalance totalEarned createdAt")
    .sort({ createdAt: -1 })
    .lean();
  return Response.json({ customers });
});
