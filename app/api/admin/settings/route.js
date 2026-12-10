import Settings from "@/models/Settings";
import { handler, ApiError } from "@/lib/handler";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/points";

export const GET = handler(async () => {
  await requireUser("admin");
  const settings = await getSettings();
  return Response.json({ settings });
});

export const PUT = handler(async (req) => {
  await requireUser("admin");
  const { spendPerPoint, expiryDays, couponValidDays } = await req.json();
  const fields = { spendPerPoint, expiryDays, couponValidDays };
  for (const [name, value] of Object.entries(fields)) {
    if (!Number.isInteger(value) || value < 1) {
      throw new ApiError(400, `${name} must be a whole number of at least 1`);
    }
  }
  const settings = await Settings.findOneAndUpdate(
    { key: "main" },
    { $set: fields },
    { upsert: true, returnDocument: "after", runValidators: true }
  );
  return Response.json({ settings });
});
