import Product from "@/models/Product";
import { handler } from "@/lib/handler";
import { getSettings } from "@/lib/points";

export const GET = handler(async () => {
  const [products, settings] = await Promise.all([
    Product.find().sort({ price: 1 }).lean(),
    getSettings(),
  ]);
  return Response.json({ products, spendPerPoint: settings.spendPerPoint });
});
