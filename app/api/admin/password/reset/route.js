import { NextResponse } from "next/server";
import {
  consumeResetToken,
  setPassword,
  MIN_PASSWORD_LENGTH,
} from "@/lib/auth/account";
import { createThrottle, clientIp } from "@/lib/auth/throttle";

export const dynamic = "force-dynamic";

const throttle = createThrottle({ max: 10, windowMs: 15 * 60 * 1000 });

export async function POST(request) {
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

  const { token, password } = body || {};
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return NextResponse.json(
      { error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` },
      { status: 422 }
    );
  }

  try {
    if (!(await consumeResetToken(token))) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired." },
        { status: 400 }
      );
    }
    await setPassword(password);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[auth] reset failed:", err.message);
    return NextResponse.json({ error: "Could not reset the password." }, { status: 500 });
  }
}
