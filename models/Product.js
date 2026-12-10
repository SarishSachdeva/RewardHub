import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: [true, "Name is required"] },
  description: String,
  category: String,
  price: { type: Number, required: [true, "Price is required"], min: 1 },
  stock: { type: Number, default: 0, min: 0 },
});

export default mongoose.models.Product || mongoose.model("Product", productSchema);
