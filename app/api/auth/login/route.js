import bcrypt from "bcryptjs";
import User from "@/models/User";
import { handler, ApiError } from "@/lib/handler";
import { authResponse } from "@/lib/auth";

export const POST = handler(async (req) => {
  const { email, password } = await req.json();
  // +passwordHash opts into the field that is select:false by default.
  const user = await User.findOne({ email: (email || "").toLowerCase() }).select(
    "+passwordHash"
  );
  // Same message for unknown email and wrong password so we do not leak which one failed.
  if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
    throw new ApiError(401, "Invalid email or password");
  }
  return authResponse(user);
});
