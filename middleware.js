import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifyToken } from "./lib/auth/session";

// Pages reachable without a session (signed-in users are sent to the desk).
const PUBLIC_ADMIN_PATHS = [
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
];

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifyToken(token);
  const isPublic = PUBLIC_ADMIN_PATHS.includes(pathname);

  if (!session && !isPublic) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  if (session && isPublic) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  return NextResponse.next();
}

// API routes check the session themselves and return 401 instead of redirecting.
export const config = {
  matcher: ["/admin/:path*"],
};
