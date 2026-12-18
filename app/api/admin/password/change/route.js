import { NextResponse } from "next/server";
import { getSession, startSession } from "@/lib/auth/server-session";
import { clearSession } from "@/lib/auth/session";
import {
  setPassword,
  recordFailedLogin,
  MIN_PASSWORD_LENGTH,
} from "@/lib/auth/account";
import { verifyPassword } from "@/lib/auth/password";
import { createThrottle, clientIp } from "@/lib/auth/throttle";

export const dynamic = "force-dynamic";

const throttle = createThrottle({ max: 10, windowMs: 15 * 60 * 1000 });

export async function POST(request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (throttle.hit(clientIp(request))) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { currentPassword, newPassword } = body || {};
  if (!(await verifyPassword(currentPassword))) {
    // Wrong current passwords count toward the same 3-strike lock as sign in.
    const { locked } = await recordFailedLogin();
    if (locked) {
      clearSession();
      return NextResponse.json(
        {
          error:
            "Account locked after 3 failed attempts. Use \"forgot password?\" on the sign in page to unlock it.",
          locked: true,
        },
        { status: 423 }
      );
    }
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 400 }
    );
  }
  if (typeof newPassword !== "string" || newPassword.length < MIN_PASSWORD_LENGTH) {
    return NextResponse.json(
      { error: `New password must be at least ${MIN_PASSWORD_LENGTH} characters.` },
      { status: 422 }
    );
  }
  if (newPassword === currentPassword) {
    return NextResponse.json(
      { error: "New password must be different from the current one." },
      { status: 422 }
    );
  }

  try {
    await setPassword(newPassword);
    // Other sessions are now invalid; keep this one signed in.
    await startSession(session.email);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[auth] change failed:", err.message);
    return NextResponse.json({ error: "Could not change the password." }, { status: 500 });
  }
}
