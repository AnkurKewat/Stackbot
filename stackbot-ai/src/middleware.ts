import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";
import { sanitizeCallbackUrl } from "@/lib/security";

const { auth } = NextAuth(authConfig);

const PROTECTED_PREFIXES = ["/account", "/dashboard", "/stacks/saved"];
const GUEST_ONLY_ROUTES = ["/login", "/signup"];

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || req.nextUrl.protocol.replace(":", "") || "http";
  const origin = host ? `${proto}://${host}` : req.nextUrl.origin;
  const isAuthenticated = Boolean(req.auth?.user);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", origin);
    const safeNext = sanitizeCallbackUrl(`${pathname}${search}`, origin, "/account");
    loginUrl.searchParams.set("callbackUrl", safeNext);
    return NextResponse.redirect(loginUrl);
  }

  const isGuestOnly = GUEST_ONLY_ROUTES.some((route) => pathname === route);
  if (isGuestOnly && isAuthenticated) {
    const requested = req.nextUrl.searchParams.get("callbackUrl");
    const target = sanitizeCallbackUrl(requested, origin, "/account");
    return NextResponse.redirect(new URL(target, origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/account/:path*", "/dashboard/:path*", "/stacks/saved/:path*", "/login", "/signup"],
};
