import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

// Edge-safe helpers (used by middleware). The database-aware session check
// lives in server-session.js so mongodb is never bundled into middleware.
export const SESSION_COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) return null;
  return new TextEncoder().encode(secret);
}

export async function verifyToken(token) {
  const secret = getSecret();
  if (!secret || !token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}

// sv is the session version; changing the password bumps it and invalidates old cookies.
export async function createSession(email, sv = 0) {
  const secret = getSecret();
  if (!secret) throw new Error("SESSION_SECRET is missing or too short");
  const token = await new SignJWT({ email, sv })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret);

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export function clearSession() {
  cookies().set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
}
