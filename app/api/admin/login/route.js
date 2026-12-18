import { NextResponse } from "next/server";
import { verifyCredentials } from "@/lib/auth/password";
import { startSession } from "@/lib/auth/server-session";
import {
  isLocked,
  recordFailedLogin,
  clearFailedLogins,
} from "@/lib/auth/account";

const LOCKED_MESSAGE =
  "Account locked after 3 failed attempts. Use \"forgot password?\" to reset your password and unlock it.";

// Simple in-memory throttle: 5 failures per 15 minutes per IP.
const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;

function isLimited(ip) {
  const entry = attempts.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.first > WINDOW_MS) {
    attempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILS;
}

function recordFail(ip) {
  const entry = attempts.get(ip);
  if (!entry || Date.now() - entry.first > WINDOW_MS) {
    attempts.set(ip, { count: 1, first: Date.now() });
  } else {
    entry.count += 1;
  }
}

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  if (isLimited(ip)) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429 }
    );
  }

  if (!process.env.ADMIN_EMAIL || !process.env.SESSION_SECRET) {
    return NextResponse.json(
      { error: "Admin login is not configured. Check .env.local." },
      { status: 500 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const isAdminEmail =
    String(body?.email || "").trim().toLowerCase() ===
    process.env.ADMIN_EMAIL.trim().toLowerCase();

  // A locked account rejects every sign in, even with the right password.
  // Only a password reset unlocks it.
  if (isAdminEmail && (await isLocked())) {
    return NextResponse.json({ error: LOCKED_MESSAGE, locked: true }, { status: 423 });
  }

  const ok = await verifyCredentials(body?.email, body?.password);
  if (!ok) {
    recordFail(ip);
    if (isAdminEmail) {
      const { locked } = await recordFailedLogin();
      if (locked) {
        return NextResponse.json(
          { error: LOCKED_MESSAGE, locked: true },
          { status: 423 }
        );
      }
    }
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  attempts.delete(ip);
  await clearFailedLogins();
  await startSession(String(body.email).trim().toLowerCase());
  return NextResponse.json({ ok: true });
}
