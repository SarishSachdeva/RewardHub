import Reward from "@/models/Reward";
import { handler, ApiError } from "@/lib/handler";
import { requireUser } from "@/lib/auth";

// Only these fields may be changed; rewards are deactivated, never deleted,
// because existing coupons reference them.
const ALLOWED = [
  "title",
  "description",
  "pointsCost",
  "discountType",
  "discountValue",
  "isActive",
];

export const PUT = handler(async (req, { params }) => {
  await requireUser("admin");
  const { id } = await params;
  const body = await req.json();

  const existing = await Reward.findById(id);
  if (!existing) throw new ApiError(404, "Reward not found");

  const updates = {};
  for (const field of ALLOWED) {
    if (body[field] !== undefined) updates[field] = body[field];
  }

  // Validate the merged result so a partial update cannot sneak in >100%.
  const type = updates.discountType ?? existing.discountType;
  const value = updates.discountValue ?? existing.discountValue;
  if (type === "percent" && Number(value) > 100) {
    throw new ApiError(400, "Percent discount cannot be more than 100");
  }

  const reward = await Reward.findByIdAndUpdate(id, updates, {
    returnDocument: "after",
    runValidators: true,
  });
  return Response.json({ reward });
});
