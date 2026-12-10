// Seeds demo users, products, rewards, and settings.
// Safe to run more than once: everything is inserted only if missing.
// Run with: node --env-file=.env.local scripts/seed.mjs
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. Run with: node --env-file=.env.local scripts/seed.mjs");
  process.exit(1);
}

await mongoose.connect(uri);
const db = mongoose.connection.db;

const users = db.collection("users");
const products = db.collection("products");
const rewards = db.collection("rewards");
const settings = db.collection("settings");

async function seedUser({ name, email, password, role }) {
  const existing = await users.findOne({ email });
  if (existing) return existing;
  const passwordHash = await bcrypt.hash(password, 10);
  const { insertedId } = await users.insertOne({
    name,
    email,
    passwordHash,
    role,
    pointsBalance: 0,
    totalEarned: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return users.findOne({ _id: insertedId });
}

await seedUser({
  name: "Store Admin",
  email: "admin@rewardhub.dev",
  password: "Admin@123",
  role: "admin",
});
await seedUser({
  name: "Demo Customer",
  email: "demo@rewardhub.dev",
  password: "Demo@123",
  role: "customer",
});

const productList = [
  { name: "Classic T-Shirt", description: "Soft cotton everyday tee", category: "Clothing", price: 499, stock: 50 },
  { name: "Steel Water Bottle", description: "1L insulated bottle", category: "Accessories", price: 349, stock: 80 },
  { name: "Leather Wallet", description: "Full-grain leather wallet", category: "Accessories", price: 799, stock: 40 },
  { name: "Sunglasses", description: "UV-protected sunglasses", category: "Accessories", price: 899, stock: 35 },
  { name: "Travel Backpack", description: "25L water-resistant backpack", category: "Bags", price: 1299, stock: 25 },
  { name: "Wireless Earbuds", description: "Bluetooth earbuds with mic", category: "Electronics", price: 1999, stock: 30 },
  { name: "Running Shoes", description: "Lightweight running shoes", category: "Footwear", price: 2499, stock: 20 },
  { name: "Desk Lamp", description: "LED desk lamp with dimmer", category: "Home", price: 649, stock: 45 },
];

for (const product of productList) {
  await products.updateOne({ name: product.name }, { $setOnInsert: product }, { upsert: true });
}

const rewardList = [
  { title: "₹50 off", description: "Flat ₹50 off your next order", pointsCost: 100, discountType: "flat", discountValue: 50 },
  { title: "₹150 off", description: "Flat ₹150 off your next order", pointsCost: 250, discountType: "flat", discountValue: 150 },
  { title: "10% off", description: "10% off your next order", pointsCost: 400, discountType: "percent", discountValue: 10 },
  { title: "₹500 off", description: "Flat ₹500 off your next order", pointsCost: 900, discountType: "flat", discountValue: 500 },
];

for (const reward of rewardList) {
  await rewards.updateOne(
    { title: reward.title },
    { $setOnInsert: { ...reward, isActive: true } },
    { upsert: true }
  );
}

await settings.updateOne(
  { key: "main" },
  { $setOnInsert: { key: "main", spendPerPoint: 10, expiryDays: 30, couponValidDays: 30 } },
  { upsert: true }
);

console.log("Seed complete.");
console.log("Admin: admin@rewardhub.dev / Admin@123");
console.log("Customer: demo@rewardhub.dev / Demo@123");

await mongoose.disconnect();
