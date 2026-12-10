import { handler, ApiError } from "@/lib/handler";
import { expireAllPoints } from "@/lib/points";

export const GET = handler(async (req) => {
  // Only Vercel Cron (or someone with the secret) may trigger this.
  const auth = req.headers.get("authorization") || "";
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    throw new ApiError(401, "Unauthorized");
  }
  const usersProcessed = await expireAllPoints();
  return Response.json({ usersProcessed });
});
