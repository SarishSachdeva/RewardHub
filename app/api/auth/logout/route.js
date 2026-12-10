import { NextResponse } from "next/server";
import { handler } from "@/lib/handler";

export const POST = handler(async () => {
  const res = NextResponse.json({ message: "Logged out" });
  // maxAge 0 tells the browser to delete the cookie immediately.
  res.cookies.set("token", "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
});
