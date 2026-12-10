import User from "@/models/User";
import { handler } from "@/lib/handler";
import { getSession, publicUser } from "@/lib/auth";
import { expireUserPoints } from "@/lib/points";

export const GET = handler(async () => {
  const session = await getSession();
  if (!session) return Response.json({ user: null });
  // Expire points lazily so the balance shown in the navbar is always fresh.
  if (session.role === "customer") await expireUserPoints(session.id);
  const user = await User.findById(session.id).lean();
  if (!user) return Response.json({ user: null });
  return Response.json({ user: publicUser(user) });
});
