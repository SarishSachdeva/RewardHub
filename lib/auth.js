import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { ApiError } from "./handler";

const COOKIE_NAME = "token";
const SEVEN_DAYS = 60 * 60 * 24 * 7;

function secret() {
  return new TextEncoder().encode(process.env.JWT_SECRET);
}

// Reads the session cookie and returns { id, role } or null when logged out.
export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { id: payload.id, role: payload.role };
  } catch {
    return null;
  }
}

// Guards a route. Throws 401 when logged out, 403 when the role does not match.
export async function requireUser(role) {
  const session = await getSession();
  if (!session) throw new ApiError(401, "Please log in");
  if (role && session.role !== role) throw new ApiError(403, "Forbidden");
  return session;
}

// The only user shape the client ever sees; never includes passwordHash.
export function publicUser(u) {
  return {
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
    pointsBalance: u.pointsBalance,
  };
}

// Signs a 7-day HS256 JWT and returns a response with the httpOnly cookie set.
export async function authResponse(user, status = 200) {
  const token = await new SignJWT({ id: user._id.toString(), role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
  const res = NextResponse.json({ user: publicUser(user) }, { status });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SEVEN_DAYS,
  });
  return res;
}
