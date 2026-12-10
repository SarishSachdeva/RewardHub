import Reward from "@/models/Reward";
import { handler, ApiError } from "@/lib/handler";
import { requireUser } from "@/lib/auth";

export const GET = handler(async () => {
  await requireUser("admin");
  const rewards = await Reward.find().sort({ pointsCost: 1 }).lean();
  return Response.json({ rewards });
});

export const POST = handler(async (req) => {
  await requireUser("admin");
  const { title, description, pointsCost, discountType, discountValue } =
    await req.json();
  if (discountType === "percent" && Number(discountValue) > 100) {
    throw new ApiError(400, "Percent discount cannot be more than 100");
  }
  const reward = await Reward.create({
    title,
    description,
    pointsCost,
    discountType,
    discountValue,
  });
  return Response.json({ reward }, { status: 201 });
});
