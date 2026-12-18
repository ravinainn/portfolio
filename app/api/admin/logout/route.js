import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function POST() {
  clearSession();
  return NextResponse.json({ ok: true });
}

// Used when a session cookie is still signed but no longer valid (password changed elsewhere).
export async function GET(request) {
  clearSession();
  return NextResponse.redirect(new URL("/admin/login", request.url));
}
