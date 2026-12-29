import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/scan",
  "/scans",
  "/privacy",
  "/ai-advisor",
  "/threat-intel",
  "/reports",
  "/incidents",
  "/history",
  "/integrations",
  "/settings",
];

function isLiveAuthEnforced(): boolean {
  const rawMockFlag = process.env.NEXT_PUBLIC_USE_MOCK_API?.trim().toLowerCase();
  if (rawMockFlag === "true") return false;
  if (rawMockFlag === "false") return true;
  return process.env.NODE_ENV === "production";
}

function hasSessionCookie(request: NextRequest): boolean {
  const customCookieName =
    process.env.NEXT_PUBLIC_AUTH_COOKIE_NAME?.trim() || "cg_session";

  if (request.cookies.get(customCookieName)?.value) return true;
  if (request.cookies.get("sb-access-token")?.value) return true;

  // Match standard Supabase SSR cookie pattern (sb-<ref>-auth-token)
  return request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("auth-token") && Boolean(cookie.value));
}

export function middleware(request: NextRequest) {
  if (!isLiveAuthEnforced()) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  if (!hasSessionCookie(request)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/scan/:path*",
    "/scans/:path*",
    "/privacy/:path*",
    "/ai-advisor/:path*",
    "/threat-intel/:path*",
    "/reports/:path*",
    "/incidents/:path*",
    "/history/:path*",
    "/integrations/:path*",
    "/settings/:path*",
  ],
};
