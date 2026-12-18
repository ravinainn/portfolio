import { NextResponse } from "next/server";
import { createResetToken } from "@/lib/auth/account";
import { createThrottle, clientIp } from "@/lib/auth/throttle";
import { isMailConfigured, sendResetEmail } from "@/lib/mail";

export const dynamic = "force-dynamic";

const throttle = createThrottle({ max: 3, windowMs: 15 * 60 * 1000 });

// Same response whether or not the email matches, so it cannot be used to probe.
const GENERIC = {
  message: "If that email belongs to the admin, a reset link has been sent.",
};

export async function POST(request) {
  if (throttle.hit(clientIp(request))) {
    return NextResponse.json(
      { error: "Too many requests. Try again later." },
      { status: 429 }
    );
  }

  const isProd = process.env.NODE_ENV === "production";
  if (!process.env.ADMIN_EMAIL || (isProd && !isMailConfigured())) {
    return NextResponse.json(
      { error: "Password reset email is not configured." },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const email = String(body?.email || "").trim().toLowerCase();
  if (email && email === process.env.ADMIN_EMAIL.trim().toLowerCase()) {
    // Build the link from SITE_URL, never from request headers.
    const base = process.env.SITE_URL || (isProd ? null : "http://localhost:3000");
    if (!base) {
      return NextResponse.json(
        { error: "SITE_URL is not configured." },
        { status: 503 }
      );
    }
    try {
      const token = await createResetToken();
      const link = `${base.replace(/\/$/, "")}/admin/reset-password?token=${token}`;
      await sendResetEmail(process.env.ADMIN_EMAIL, link);
    } catch (err) {
      console.error("[auth] reset email failed:", err.message);
    }
  }

  return NextResponse.json(GENERIC);
}
