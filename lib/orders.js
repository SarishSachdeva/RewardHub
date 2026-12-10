import Product from "@/models/Product";
import Order from "@/models/Order";
import Coupon from "@/models/Coupon";
import { ApiError } from "./handler";
import { withTransaction } from "./db";
import { getSettings, addPoints } from "./points";
import { calcDiscount } from "./discount";

// Places an order inside one transaction: stock, coupon, order, and points
// all commit together or not at all. Prices always come from the database,
// never from the client.
export async function placeOrder(userId, items, couponCode) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, "Your cart is empty");
  }
  const settings = await getSettings();

  return withTransaction(async (session) => {
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const qty = Number(item.qty);
      if (!Number.isInteger(qty) || qty < 1) {
        throw new ApiError(400, "Invalid quantity");
      }
      // Atomic stock decrement: only succeeds when enough stock remains.
      const product = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { returnDocument: "after", session }
      );
      if (!product) throw new ApiError(400, "One of the items is out of stock");
      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        qty,
      });
      subtotal += product.price * qty;
    }

    let discount = 0;
    let coupon = null;
    if (couponCode) {
      const code = String(couponCode).trim().toUpperCase();
      const now = new Date();
      // Atomic mark-as-used: only an active, unexpired coupon of this user matches.
      coupon = await Coupon.findOneAndUpdate(
        { code, userId, status: "active", expiresAt: { $gt: now } },
        { $set: { status: "used", usedAt: now } },
        { returnDocument: "after", session }
      );
      if (!coupon) throw new ApiError(400, "Invalid or expired coupon");
      discount = calcDiscount(coupon, subtotal);
    }

    const total = subtotal - discount;
    const pointsEarned = Math.floor(total / settings.spendPerPoint);

    const [order] = await Order.create(
      [
        {
          userId,
          items: orderItems,
          subtotal,
          discount,
          total,
          couponCode: coupon ? coupon.code : undefined,
          pointsEarned,
        },
      ],
      { session }
    );

    await addPoints(
      {
        userId,
        points: pointsEarned,
        orderId: order._id,
        description: `Order #${order._id.toString().slice(-6).toUpperCase()}`,
      },
      session,
      settings
    );

    return order;
  });
}
