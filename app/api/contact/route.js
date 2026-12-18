import { NextResponse } from "next/server";
import { createThrottle, clientIp } from "@/lib/auth/throttle";
import { isMailConfigured, sendContactEmail } from "@/lib/mail";

export const dynamic = "force-dynamic";

// 5 messages per hour per IP
const throttle = createThrottle({ max: 5, windowMs: 60 * 60 * 1000 });

// Collapses newlines so a value can never inject mail headers.
const oneLine = (v) => String(v ?? "").replace(/[\r\n]+/g, " ").trim();

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field. Pretend success to bots.
  if (body?.website) return NextResponse.json({ ok: true });

  if (throttle.hit(clientIp(request))) {
    return NextResponse.json(
      { error: "Too many messages. Please try again later." },
      { status: 429 }
    );
  }

  const name = oneLine(body?.name);
  const email = oneLine(body?.email);
  const message = String(body?.message ?? "").trim();

  if (!name || name.length > 100) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 422 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 422 });
  }
  if (!message || message.length > 5000) {
    return NextResponse.json(
      { error: "Please enter a message (up to 5000 characters)." },
      { status: 422 }
    );
  }

  if (process.env.NODE_ENV === "production" && !isMailConfigured()) {
    return NextResponse.json(
      { error: "Messages can't be sent right now. Please email me directly." },
      { status: 503 }
    );
  }

  try {
    await sendContactEmail({ name, email, message });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact] send failed:", err.message);
    return NextResponse.json(
      { error: "Could not send your message. Please try again later." },
      { status: 500 }
    );
  }
}
