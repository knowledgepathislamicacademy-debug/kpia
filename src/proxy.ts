import { NextResponse } from "next/server";
import { auth } from "@/auth";

const MAINTENANCE_PATH = "/maintenance";

export const proxy = auth((request) => {
  const { pathname, searchParams } = request.nextUrl;
  const isPortal = pathname === "/portal" || pathname.startsWith("/portal/");
  const maintenance = process.env.MAINTENANCE_MODE === "true";
  const bypassSecret = process.env.MAINTENANCE_BYPASS_SECRET;
  const hasBypass = Boolean(bypassSecret) && request.cookies.get("kpia_maintenance_bypass")?.value === bypassSecret;

  if (maintenance && bypassSecret && searchParams.get("preview") === bypassSecret) {
    const cleanUrl = request.nextUrl.clone();
    cleanUrl.searchParams.delete("preview");
    const response = NextResponse.redirect(cleanUrl);
    response.cookies.set("kpia_maintenance_bypass", bypassSecret, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 6 * 60 * 60 });
    return response;
  }
  if (maintenance && !hasBypass) {
    if (pathname === MAINTENANCE_PATH) return NextResponse.next();
    const response = NextResponse.rewrite(new URL(MAINTENANCE_PATH, request.url), { status: 503 });
    response.headers.set("Retry-After", "3600");
    response.headers.set("Cache-Control", "no-store, must-revalidate");
    return response;
  }
  if (!maintenance && pathname === MAINTENANCE_PATH) return NextResponse.redirect(new URL("/", request.url));

  if (isPortal) {
    const session = request.auth;
    if (!session?.user?.id) {
      const login = request.nextUrl.clone();
      login.pathname = "/login";
      login.search = "";
      login.searchParams.set("redirectTo", `${pathname}${request.nextUrl.search}`);
      return NextResponse.redirect(login);
    }
  }

  const response = NextResponse.next();
  if (isPortal) response.headers.set("Cache-Control", "private, no-store");
  return response;
});

export const config = {
  matcher: [
    "/portal/:path*",
    "/maintenance",
    "/((?!api/auth|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};

