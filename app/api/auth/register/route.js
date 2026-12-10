import bcrypt from "bcryptjs";
import User from "@/models/User";
import { handler, ApiError } from "@/lib/handler";
import { authResponse } from "@/lib/auth";

export const POST = handler(async (req) => {
  const { name, email, password } = await req.json();
  if (!name || !name.trim()) throw new ApiError(400, "Name is required");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "A valid email is required");
  }
  if (!password || password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters");
  }

  const existing = await User.findOne({ email: email.toLowerCase() }).lean();
  if (existing) throw new ApiError(409, "Email already registered");

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase(),
    passwordHash,
  });
  return authResponse(user, 201);
});
