import Order from "@/models/Order";
import { handler } from "@/lib/handler";
import { requireUser } from "@/lib/auth";
import { placeOrder } from "@/lib/orders";

export const POST = handler(async (req) => {
  // The user id always comes from the session, never from the request body.
  const session = await requireUser("customer");
  const { items, couponCode } = await req.json();
  const order = await placeOrder(session.id, items, couponCode);
  return Response.json({ order }, { status: 201 });
});

export const GET = handler(async () => {
  const session = await requireUser("customer");
  const orders = await Order.find({ userId: session.id })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();
  return Response.json({ orders });
});
